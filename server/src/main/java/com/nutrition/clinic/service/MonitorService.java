package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.BodyMeasureVO;
import com.nutrition.clinic.dto.LabReportVO;
import com.nutrition.clinic.dto.MonitorDashboardVO;
import com.nutrition.clinic.dto.MonitorSeriesPointVO;
import com.nutrition.clinic.dto.MonitorSeriesVO;
import com.nutrition.clinic.entity.AssessmentRecord;
import com.nutrition.clinic.entity.ClinicBodyMeasure;
import com.nutrition.clinic.entity.ClinicLabItem;
import com.nutrition.clinic.entity.ClinicLabReport;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.entity.ScreeningRecord;
import com.nutrition.clinic.mapper.AssessmentRecordMapper;
import com.nutrition.clinic.mapper.ClinicBodyMeasureMapper;
import com.nutrition.clinic.mapper.ClinicLabItemMapper;
import com.nutrition.clinic.mapper.ClinicLabReportMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import com.nutrition.clinic.mapper.ScreeningRecordMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class MonitorService {

    private static final DateTimeFormatter DT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private static final List<String> LAB_KEYS = Arrays.asList("ALB", "PA", "GLU", "CREA");

    private final EncounterMapper encounterMapper;
    private final ScreeningRecordMapper screeningRecordMapper;
    private final AssessmentRecordMapper assessmentRecordMapper;
    private final ClinicBodyMeasureMapper bodyMeasureMapper;
    private final ClinicLabReportMapper labReportMapper;
    private final ClinicLabItemMapper labItemMapper;
    private final LabService labService;

    public MonitorService(EncounterMapper encounterMapper,
                          ScreeningRecordMapper screeningRecordMapper,
                          AssessmentRecordMapper assessmentRecordMapper,
                          ClinicBodyMeasureMapper bodyMeasureMapper,
                          ClinicLabReportMapper labReportMapper,
                          ClinicLabItemMapper labItemMapper,
                          LabService labService) {
        this.encounterMapper = encounterMapper;
        this.screeningRecordMapper = screeningRecordMapper;
        this.assessmentRecordMapper = assessmentRecordMapper;
        this.bodyMeasureMapper = bodyMeasureMapper;
        this.labReportMapper = labReportMapper;
        this.labItemMapper = labItemMapper;
        this.labService = labService;
    }

    public MonitorDashboardVO dashboard(String encounterId) {
        requireEncounter(encounterId);
        MonitorDashboardVO vo = new MonitorDashboardVO();

        List<ClinicBodyMeasure> measures = bodyMeasureMapper.selectList(new LambdaQueryWrapper<ClinicBodyMeasure>()
                .eq(ClinicBodyMeasure::getEncounterId, encounterId)
                .orderByAsc(ClinicBodyMeasure::getMeasureTime));
        for (ClinicBodyMeasure m : measures) {
            vo.getBodyMeasures().add(toBodyVo(m));
        }
        vo.getScreenSeries().add(buildWeightSeries(measures));
        vo.getScreenSeries().add(buildBmiSeries(measures));
        vo.getScreenSeries().add(buildScreenSeries(encounterId));

        vo.getAssessSeries().add(buildAssessSeries(encounterId));
        vo.getLabSeries().addAll(buildLabSeries(encounterId));

        List<LabReportVO> labs = labService.listByEncounter(encounterId, null);
        int limit = Math.min(5, labs.size());
        for (int i = 0; i < limit; i++) {
            vo.getRecentLabs().add(labs.get(i));
        }
        return vo;
    }

    private MonitorSeriesVO buildWeightSeries(List<ClinicBodyMeasure> measures) {
        MonitorSeriesVO s = series("weight", "体重", "kg");
        for (ClinicBodyMeasure m : measures) {
            if (m.getWeightKg() == null) {
                continue;
            }
            s.getPoints().add(point(m.getMeasureTime(), m.getWeightKg().toPlainString(), "kg", null));
        }
        return s;
    }

    private MonitorSeriesVO buildBmiSeries(List<ClinicBodyMeasure> measures) {
        MonitorSeriesVO s = series("bmi", "BMI", "");
        for (ClinicBodyMeasure m : measures) {
            if (m.getBmi() == null) {
                continue;
            }
            s.getPoints().add(point(m.getMeasureTime(), m.getBmi().toPlainString(), "", null));
        }
        return s;
    }

    private MonitorSeriesVO buildScreenSeries(String encounterId) {
        MonitorSeriesVO s = series("screen", "筛查评分", "分");
        List<ScreeningRecord> rows = screeningRecordMapper.selectList(new LambdaQueryWrapper<ScreeningRecord>()
                .eq(ScreeningRecord::getEncounterId, encounterId)
                .ne(ScreeningRecord::getStatus, "void")
                .orderByAsc(ScreeningRecord::getScreenedAt));
        for (ScreeningRecord r : rows) {
            if (r.getScore() == null) {
                continue;
            }
            String label = StringUtils.hasText(r.getScaleName()) ? r.getScaleName() : "筛查";
            MonitorSeriesPointVO p = point(r.getScreenedAt(), r.getScore().toPlainString(), "分", r.getRisk());
            p.setLabel(label);
            s.getPoints().add(p);
        }
        return s;
    }

    private MonitorSeriesVO buildAssessSeries(String encounterId) {
        MonitorSeriesVO s = series("assess", "评估评分", "分");
        List<AssessmentRecord> rows = assessmentRecordMapper.selectList(new LambdaQueryWrapper<AssessmentRecord>()
                .eq(AssessmentRecord::getEncounterId, encounterId)
                .ne(AssessmentRecord::getStatus, "void")
                .orderByAsc(AssessmentRecord::getAssessedAt));
        for (AssessmentRecord r : rows) {
            if (r.getScore() == null) {
                continue;
            }
            String label = StringUtils.hasText(r.getScaleName()) ? r.getScaleName() : "评估";
            MonitorSeriesPointVO p = point(r.getAssessedAt(), r.getScore().toPlainString(), "分", r.getRisk());
            p.setLabel(label);
            s.getPoints().add(p);
        }
        return s;
    }

    private List<MonitorSeriesVO> buildLabSeries(String encounterId) {
        List<ClinicLabReport> reports = labReportMapper.selectList(new LambdaQueryWrapper<ClinicLabReport>()
                .eq(ClinicLabReport::getEncounterId, encounterId)
                .orderByAsc(ClinicLabReport::getReportTime));
        if (reports.isEmpty()) {
            return Collections.emptyList();
        }
        Map<String, ClinicLabReport> reportMap = new HashMap<String, ClinicLabReport>();
        List<String> ids = new ArrayList<String>();
        for (ClinicLabReport r : reports) {
            reportMap.put(r.getId(), r);
            ids.add(r.getId());
        }
        List<ClinicLabItem> items = labItemMapper.selectList(new LambdaQueryWrapper<ClinicLabItem>()
                .in(ClinicLabItem::getReportId, ids)
                .in(ClinicLabItem::getItemCode, LAB_KEYS)
                .orderByAsc(ClinicLabItem::getSortNo));

        Map<String, MonitorSeriesVO> seriesMap = new LinkedHashMap<String, MonitorSeriesVO>();
        for (String key : LAB_KEYS) {
            seriesMap.put(key, series(key, labName(key), labUnit(key)));
        }
        for (ClinicLabItem it : items) {
            ClinicLabReport report = reportMap.get(it.getReportId());
            if (report == null || !seriesMap.containsKey(it.getItemCode())) {
                continue;
            }
            MonitorSeriesVO s = seriesMap.get(it.getItemCode());
            if (!StringUtils.hasText(s.getUnit()) && StringUtils.hasText(it.getUnit())) {
                s.setUnit(it.getUnit());
            }
            if (!StringUtils.hasText(s.getName()) || s.getName().equals(it.getItemCode())) {
                s.setName(it.getItemName());
            }
            MonitorSeriesPointVO p = point(report.getReportTime(), it.getResultValue(),
                    it.getUnit(), normalizeFlag(it.getFlag()));
            p.setLabel(report.getReportName());
            s.getPoints().add(p);
        }
        List<MonitorSeriesVO> result = new ArrayList<MonitorSeriesVO>();
        for (MonitorSeriesVO s : seriesMap.values()) {
            if (!s.getPoints().isEmpty()) {
                result.add(s);
            }
        }
        return result;
    }

    private BodyMeasureVO toBodyVo(ClinicBodyMeasure m) {
        BodyMeasureVO vo = new BodyMeasureVO();
        vo.setId(m.getId());
        vo.setMeasureTime(m.getMeasureTime());
        vo.setHeightCm(m.getHeightCm());
        vo.setWeightKg(m.getWeightKg());
        vo.setBmi(m.getBmi());
        vo.setRemark(m.getRemark());
        vo.setOperatorName(m.getOperatorName());
        return vo;
    }

    private MonitorSeriesVO series(String key, String name, String unit) {
        MonitorSeriesVO s = new MonitorSeriesVO();
        s.setKey(key);
        s.setName(name);
        s.setUnit(unit);
        return s;
    }

    private MonitorSeriesPointVO point(LocalDateTime time, String value, String unit, String flag) {
        MonitorSeriesPointVO p = new MonitorSeriesPointVO();
        p.setTime(time == null ? null : DT.format(time));
        p.setValue(value);
        p.setUnit(unit);
        p.setFlag(flag);
        return p;
    }

    private String labName(String code) {
        if ("ALB".equals(code)) return "白蛋白";
        if ("PA".equals(code)) return "前白蛋白";
        if ("GLU".equals(code)) return "空腹血糖";
        if ("CREA".equals(code)) return "肌酐";
        return code;
    }

    private String labUnit(String code) {
        if ("ALB".equals(code)) return "g/L";
        if ("PA".equals(code)) return "mg/L";
        if ("GLU".equals(code)) return "mmol/L";
        if ("CREA".equals(code)) return "μmol/L";
        return "";
    }

    private String normalizeFlag(String flag) {
        if (!StringUtils.hasText(flag) || "N".equalsIgnoreCase(flag)) {
            return null;
        }
        return flag.toUpperCase();
    }

    private Encounter requireEncounter(String id) {
        Encounter e = encounterMapper.selectById(id);
        if (e == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        return e;
    }
}
