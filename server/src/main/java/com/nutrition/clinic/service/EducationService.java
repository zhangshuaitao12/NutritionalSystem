package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.EduRecordVO;
import com.nutrition.clinic.dto.EduTemplateVO;
import com.nutrition.clinic.dto.SubmitEduRequest;
import com.nutrition.clinic.entity.ClinicEduRecord;
import com.nutrition.clinic.entity.ClinicEduTemplate;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.mapper.ClinicEduRecordMapper;
import com.nutrition.clinic.mapper.ClinicEduTemplateMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import javax.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class EducationService {

    private static final DateTimeFormatter DT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter DT_MIN = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final ClinicEduTemplateMapper templateMapper;
    private final ClinicEduRecordMapper recordMapper;
    private final EncounterMapper encounterMapper;

    public EducationService(ClinicEduTemplateMapper templateMapper,
                            ClinicEduRecordMapper recordMapper,
                            EncounterMapper encounterMapper) {
        this.templateMapper = templateMapper;
        this.recordMapper = recordMapper;
        this.encounterMapper = encounterMapper;
    }

    public List<EduTemplateVO> listTemplates(String keyword, String scope, String eduType) {
        LambdaQueryWrapper<ClinicEduTemplate> q = new LambdaQueryWrapper<ClinicEduTemplate>()
                .eq(ClinicEduTemplate::getEnabled, true)
                .orderByAsc(ClinicEduTemplate::getCategory)
                .orderByAsc(ClinicEduTemplate::getName);
        if (StringUtils.hasText(scope)) {
            q.eq(ClinicEduTemplate::getScope, scope.trim());
        }
        if (StringUtils.hasText(eduType)) {
            q.eq(ClinicEduTemplate::getEduType, eduType.trim());
        }
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            q.and(w -> w.like(ClinicEduTemplate::getName, kw)
                    .or().like(ClinicEduTemplate::getCategory, kw)
                    .or().like(ClinicEduTemplate::getDescription, kw));
        }
        List<ClinicEduTemplate> rows = templateMapper.selectList(q);
        List<EduTemplateVO> list = new ArrayList<EduTemplateVO>();
        for (ClinicEduTemplate row : rows) {
            list.add(toTplVo(row));
        }
        return list;
    }

    public List<EduRecordVO> listByEncounter(String encounterId) {
        requireEncounter(encounterId);
        List<ClinicEduRecord> rows = recordMapper.selectList(new LambdaQueryWrapper<ClinicEduRecord>()
                .eq(ClinicEduRecord::getEncounterId, encounterId)
                .ne(ClinicEduRecord::getStatus, "void")
                .orderByDesc(ClinicEduRecord::getEduTime));
        List<EduRecordVO> list = new ArrayList<EduRecordVO>();
        for (ClinicEduRecord row : rows) {
            list.add(toRecordVo(row));
        }
        return list;
    }

    public EduRecordVO getById(String id) {
        ClinicEduRecord row = recordMapper.selectById(id);
        if (row == null || "void".equals(row.getStatus())) {
            throw new BusinessException(404, "宣教记录不存在");
        }
        return toRecordVo(row);
    }

    @Transactional
    public EduRecordVO submit(String encounterId, SubmitEduRequest req, HttpServletRequest request) {
        Encounter e = requireEncounter(encounterId);
        if (!StringUtils.hasText(req.getTitle()) || !StringUtils.hasText(req.getContent())) {
            throw new BusinessException(400, "标题与内容不能为空");
        }
        ClinicEduRecord row = new ClinicEduRecord();
        row.setId(UUID.randomUUID().toString().replace("-", ""));
        row.setEncounterId(e.getId());
        row.setPatientId(e.getPatientId());
        row.setEduType(StringUtils.hasText(req.getEduType()) ? req.getEduType().trim() : "edu");
        row.setTitle(req.getTitle().trim());
        row.setDescription(req.getDescription());
        row.setContent(req.getContent().trim());
        row.setDeptName(StringUtils.hasText(req.getDeptName()) ? req.getDeptName().trim() : "营养科");
        row.setStatus("submitted");
        row.setOperatorId((String) request.getAttribute(AuthInterceptor.ATTR_USER_ID));
        row.setOperatorName((String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME));
        row.setEduTime(parseDateTime(req.getEduTime()));
        row.setCreatedAt(LocalDateTime.now());
        recordMapper.insert(row);
        return toRecordVo(row);
    }

    @Transactional
    public void voidRecord(String id) {
        ClinicEduRecord row = recordMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "宣教记录不存在");
        }
        row.setStatus("void");
        recordMapper.updateById(row);
    }

    private Encounter requireEncounter(String id) {
        Encounter e = encounterMapper.selectById(id);
        if (e == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        return e;
    }

    private LocalDateTime parseDateTime(String raw) {
        if (!StringUtils.hasText(raw)) {
            return LocalDateTime.now();
        }
        String s = raw.trim().replace('T', ' ');
        try {
            if (s.length() == 16) return LocalDateTime.parse(s, DT_MIN);
            if (s.length() >= 19) return LocalDateTime.parse(s.substring(0, 19), DT);
        } catch (Exception ignored) {
        }
        return LocalDateTime.now();
    }

    private EduTemplateVO toTplVo(ClinicEduTemplate row) {
        EduTemplateVO vo = new EduTemplateVO();
        vo.setId(row.getId());
        vo.setScope(row.getScope());
        vo.setEduType(row.getEduType());
        vo.setCategory(row.getCategory());
        vo.setName(row.getName());
        vo.setDescription(row.getDescription());
        vo.setContent(row.getContent());
        return vo;
    }

    private EduRecordVO toRecordVo(ClinicEduRecord row) {
        EduRecordVO vo = new EduRecordVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setPatientId(row.getPatientId());
        vo.setEduType(row.getEduType());
        vo.setTypeLabel(typeLabel(row.getEduType()));
        vo.setTitle(row.getTitle());
        vo.setDescription(row.getDescription());
        vo.setContent(row.getContent());
        vo.setDeptName(row.getDeptName());
        vo.setStatus(row.getStatus());
        vo.setOperatorName(row.getOperatorName());
        vo.setEduTime(row.getEduTime());
        return vo;
    }

    private String typeLabel(String type) {
        if ("exercise".equals(type)) return "运动指导";
        if ("recipe".equals(type)) return "食谱推荐";
        if ("exchange".equals(type)) return "食物交换份";
        if ("pagoda".equals(type)) return "膳食宝塔";
        return "营养宣教";
    }
}
