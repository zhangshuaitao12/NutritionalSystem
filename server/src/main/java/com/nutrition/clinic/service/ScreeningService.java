package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.ScreeningRecordVO;
import com.nutrition.clinic.dto.SubmitScreeningRequest;
import com.nutrition.clinic.dto.scale.ScaleDefinitionDTO;
import com.nutrition.clinic.dto.scale.ScaleResultRuleDTO;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.entity.ScreeningRecord;
import com.nutrition.clinic.mapper.EncounterMapper;
import com.nutrition.clinic.mapper.ScreeningRecordMapper;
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
public class ScreeningService {

    private final ScreeningRecordMapper screeningRecordMapper;
    private final EncounterMapper encounterMapper;
    private final ScaleDefinitionStore definitionStore;
    private final ScaleScoreEngine scoreEngine;
    private final ObjectMapper objectMapper;
    private final ScreenReviewTaskService screenReviewTaskService;

    public ScreeningService(ScreeningRecordMapper screeningRecordMapper,
                            EncounterMapper encounterMapper,
                            ScaleDefinitionStore definitionStore,
                            ScaleScoreEngine scoreEngine,
                            ObjectMapper objectMapper,
                            ScreenReviewTaskService screenReviewTaskService) {
        this.screeningRecordMapper = screeningRecordMapper;
        this.encounterMapper = encounterMapper;
        this.definitionStore = definitionStore;
        this.scoreEngine = scoreEngine;
        this.objectMapper = objectMapper;
        this.screenReviewTaskService = screenReviewTaskService;
    }

    public List<ScreeningRecordVO> listByEncounter(String encounterId) {
        List<ScreeningRecord> rows = screeningRecordMapper.selectList(new LambdaQueryWrapper<ScreeningRecord>()
                .eq(ScreeningRecord::getEncounterId, encounterId)
                .ne(ScreeningRecord::getStatus, "void")
                .orderByDesc(ScreeningRecord::getScreenedAt));
        List<ScreeningRecordVO> list = new ArrayList<ScreeningRecordVO>();
        for (ScreeningRecord row : rows) {
            list.add(toVo(row));
        }
        return list;
    }

    public ScreeningRecordVO getById(String id) {
        ScreeningRecord row = screeningRecordMapper.selectById(id);
        if (row == null || "void".equals(row.getStatus())) {
            throw new BusinessException(404, "筛查记录不存在");
        }
        return toVo(row);
    }

    @Transactional
    public ScreeningRecordVO submit(String encounterId, SubmitScreeningRequest req, HttpServletRequest request) {
        Encounter encounter = encounterMapper.selectById(encounterId);
        if (encounter == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        ScaleDefinitionDTO def = definitionStore.require(req.getScaleCode().trim());
        ScaleScoreEngine.ScoreOutcome outcome = scoreEngine.score(def, req.getAnswers());
        ScaleResultRuleDTO rule = outcome.getRule();

        ScreeningRecord row = new ScreeningRecord();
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
        row.setScreenedAt(LocalDateTime.now());
        row.setCreatedAt(LocalDateTime.now());
        screeningRecordMapper.insert(row);

        // 回写就诊摘要与风险（取最新筛查）
        String summary = def.getName() + " · " + outcome.getScore().stripTrailingZeros().toPlainString() + "分 · "
                + riskLabel(rule.getRisk());
        encounter.setScreenSummary(summary);
        encounter.setRisk(rule.getRisk());
        encounterMapper.updateById(encounter);

        screenReviewTaskService.onScreeningSubmitted(row);
        return toVo(row);
    }

    @Transactional
    public ScreeningRecordVO sign(String id) {
        ScreeningRecord row = screeningRecordMapper.selectById(id);
        if (row == null || "void".equals(row.getStatus())) {
            throw new BusinessException(404, "筛查记录不存在");
        }
        if ("signed".equals(row.getStatus())) {
            return toVo(row);
        }
        row.setStatus("signed");
        screeningRecordMapper.updateById(row);
        return toVo(row);
    }

    @Transactional
    public void voidRecord(String id) {
        ScreeningRecord row = screeningRecordMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "筛查记录不存在");
        }
        row.setStatus("void");
        screeningRecordMapper.updateById(row);
    }

    private String riskLabel(String risk) {
        if ("high".equals(risk)) {
            return "有风险";
        }
        if ("mid".equals(risk)) {
            return "中风险";
        }
        return "低风险/暂无风险";
    }

    private ScreeningRecordVO toVo(ScreeningRecord row) {
        ScreeningRecordVO vo = new ScreeningRecordVO();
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
        vo.setScreenedAt(row.getScreenedAt());
        vo.setAnswers(parseAnswers(row.getAnswersJson()));
        return vo;
    }

    /** 演示：同步院方筛查数据 */
    public Map<String, Object> syncFromHis(String encounterId) {
        List<ScreeningRecordVO> list = listByEncounter(encounterId);
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("synced", true);
        m.put("message", "已同步院方筛查数据（演示）");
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
