package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.AssessmentRecordVO;
import com.nutrition.clinic.dto.SubmitAssessmentRequest;
import com.nutrition.clinic.dto.scale.ScaleDefinitionDTO;
import com.nutrition.clinic.dto.scale.ScaleResultRuleDTO;
import com.nutrition.clinic.entity.AssessmentRecord;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.mapper.AssessmentRecordMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import javax.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AssessmentService {

    private final AssessmentRecordMapper assessmentRecordMapper;
    private final EncounterMapper encounterMapper;
    private final ScaleDefinitionStore definitionStore;
    private final ScaleScoreEngine scoreEngine;
    private final ObjectMapper objectMapper;
    private final ScreenReviewTaskService screenReviewTaskService;

    public AssessmentService(AssessmentRecordMapper assessmentRecordMapper,
                             EncounterMapper encounterMapper,
                             ScaleDefinitionStore definitionStore,
                             ScaleScoreEngine scoreEngine,
                             ObjectMapper objectMapper,
                             ScreenReviewTaskService screenReviewTaskService) {
        this.assessmentRecordMapper = assessmentRecordMapper;
        this.encounterMapper = encounterMapper;
        this.definitionStore = definitionStore;
        this.scoreEngine = scoreEngine;
        this.objectMapper = objectMapper;
        this.screenReviewTaskService = screenReviewTaskService;
    }

    public List<AssessmentRecordVO> listByEncounter(String encounterId) {
        List<AssessmentRecord> rows = assessmentRecordMapper.selectList(new LambdaQueryWrapper<AssessmentRecord>()
                .eq(AssessmentRecord::getEncounterId, encounterId)
                .ne(AssessmentRecord::getStatus, "void")
                .orderByDesc(AssessmentRecord::getAssessedAt));
        List<AssessmentRecordVO> list = new ArrayList<AssessmentRecordVO>();
        for (AssessmentRecord row : rows) {
            list.add(toVo(row));
        }
        return list;
    }

    public AssessmentRecordVO getById(String id) {
        AssessmentRecord row = assessmentRecordMapper.selectById(id);
        if (row == null || "void".equals(row.getStatus())) {
            throw new BusinessException(404, "评估记录不存在");
        }
        return toVo(row);
    }

    @Transactional
    public AssessmentRecordVO submit(String encounterId, SubmitAssessmentRequest req, HttpServletRequest request) {
        Encounter encounter = encounterMapper.selectById(encounterId);
        if (encounter == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        ScaleDefinitionDTO def = definitionStore.require(req.getScaleCode().trim());
        if (def.getBizType() != null && !"assessment".equals(def.getBizType())) {
            throw new BusinessException(400, "该量表不是评估量表");
        }
        ScaleScoreEngine.ScoreOutcome outcome = scoreEngine.score(def, req.getAnswers());
        ScaleResultRuleDTO rule = outcome.getRule();

        AssessmentRecord row = new AssessmentRecord();
        row.setId(UUID.randomUUID().toString().replace("-", ""));
        row.setEncounterId(encounterId);
        row.setPatientId(encounter.getPatientId());
        row.setScaleCode(def.getCode());
        row.setScaleName(def.getName());
        row.setScore(outcome.getScore());
        row.setResultText(rule.getResult());
        row.setRisk(rule.getRisk());
        row.setAdvice(rule.getAdvice());
        row.setRuleKey(rule.getKey());
        try {
            row.setAnswersJson(objectMapper.writeValueAsString(req.getAnswers()));
        } catch (Exception e) {
            throw new BusinessException(500, "答卷序列化失败");
        }
        row.setStatus(Boolean.TRUE.equals(req.getSigned()) ? "signed" : "submitted");
        row.setOperatorId((String) request.getAttribute(AuthInterceptor.ATTR_USER_ID));
        row.setOperatorName((String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME));
        row.setAssessedAt(LocalDateTime.now());
        row.setCreatedAt(LocalDateTime.now());
        assessmentRecordMapper.insert(row);

        String summary = def.getName() + " · " + outcome.getScore().stripTrailingZeros().toPlainString() + "分 · "
                + rule.getResult();
        encounter.setAssessSummary(summary);
        encounterMapper.updateById(encounter);

        screenReviewTaskService.onAssessmentSubmitted(row);
        return toVo(row);
    }

    @Transactional
    public AssessmentRecordVO sign(String id) {
        AssessmentRecord row = assessmentRecordMapper.selectById(id);
        if (row == null || "void".equals(row.getStatus())) {
            throw new BusinessException(404, "评估记录不存在");
        }
        if ("signed".equals(row.getStatus())) {
            return toVo(row);
        }
        row.setStatus("signed");
        assessmentRecordMapper.updateById(row);
        return toVo(row);
    }

    @Transactional
    public void voidRecord(String id) {
        AssessmentRecord row = assessmentRecordMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "评估记录不存在");
        }
        row.setStatus("void");
        assessmentRecordMapper.updateById(row);
    }

    private AssessmentRecordVO toVo(AssessmentRecord row) {
        AssessmentRecordVO vo = new AssessmentRecordVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setPatientId(row.getPatientId());
        vo.setScaleCode(row.getScaleCode());
        vo.setScaleName(row.getScaleName());
        vo.setScore(row.getScore());
        vo.setResultText(row.getResultText());
        vo.setRisk(row.getRisk());
        vo.setAdvice(row.getAdvice());
        vo.setRuleKey(row.getRuleKey());
        vo.setStatus(row.getStatus());
        vo.setOperatorId(row.getOperatorId());
        vo.setOperatorName(row.getOperatorName());
        vo.setAssessedAt(row.getAssessedAt());
        vo.setAnswers(parseAnswers(row.getAnswersJson()));
        return vo;
    }

    /** 演示：同步院方评估数据 */
    public Map<String, Object> syncFromHis(String encounterId) {
        List<AssessmentRecordVO> list = listByEncounter(encounterId);
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("synced", true);
        m.put("message", "已同步院方评估数据（演示）");
        m.put("count", list.size());
        m.put("syncedAt", LocalDateTime.now().toString().replace('T', ' ').substring(0, 19));
        return m;
    }

    private Map<String, String> parseAnswers(String json) {
        if (!StringUtils.hasText(json)) {
            return Collections.emptyMap();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<Map<String, String>>() {
            });
        } catch (Exception e) {
            return Collections.emptyMap();
        }
    }
}
