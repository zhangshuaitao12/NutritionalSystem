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
import com.nutrition.clinic.entity.ClinicDiagnosis;
import com.nutrition.clinic.entity.ClinicLabItem;
import com.nutrition.clinic.entity.ClinicLabReport;
import com.nutrition.clinic.entity.ClinicNutritionSetting;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.entity.ScreeningRecord;
import com.nutrition.clinic.mapper.AssessmentRecordMapper;
import com.nutrition.clinic.mapper.ClinicBodyMeasureMapper;
import com.nutrition.clinic.mapper.ClinicDiagnosisMapper;
import com.nutrition.clinic.mapper.ClinicLabItemMapper;
import com.nutrition.clinic.mapper.ClinicLabReportMapper;
import com.nutrition.clinic.mapper.ClinicNutritionSettingMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import com.nutrition.clinic.mapper.ScreeningRecordMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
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

    private final EncounterMapper encounterMapper;
    private final ScreeningRecordMapper screeningRecordMapper;
    private final AssessmentRecordMapper assessmentRecordMapper;
    private final ClinicBodyMeasureMapper bodyMeasureMapper;
    private final ClinicLabReportMapper labReportMapper;
    private final ClinicLabItemMapper labItemMapper;
    private final LabService labService;
    private final MonitorFieldStore monitorFieldStore;
    private final ClinicNutritionSettingMapper nutritionSettingMapper;
    private final ClinicDiagnosisMapper diagnosisMapper;

    public MonitorService(EncounterMapper encounterMapper,
                          ScreeningRecordMapper screeningRecordMapper,
                          AssessmentRecordMapper assessmentRecordMapper,
                          ClinicBodyMeasureMapper bodyMeasureMapper,
                          ClinicLabReportMapper labReportMapper,
                          ClinicLabItemMapper labItemMapper,
                          LabService labService,
                          MonitorFieldStore monitorFieldStore,
                          ClinicNutritionSettingMapper nutritionSettingMapper,
                          ClinicDiagnosisMapper diagnosisMapper) {
        this.encounterMapper = encounterMapper;
        this.screeningRecordMapper = screeningRecordMapper;
        this.assessmentRecordMapper = assessmentRecordMapper;
        this.bodyMeasureMapper = bodyMeasureMapper;
        this.labReportMapper = labReportMapper;
        this.labItemMapper = labItemMapper;
        this.labService = labService;
        this.monitorFieldStore = monitorFieldStore;
        this.nutritionSettingMapper = nutritionSettingMapper;
        this.diagnosisMapper = diagnosisMapper;
    }

    public MonitorDashboardVO dashboard(String encounterId) {
        Encounter encounter = requireEncounter(encounterId);
        MonitorDashboardVO vo = new MonitorDashboardVO();
        vo.getTree().addAll(monitorFieldStore.tree());
        vo.getDefaultPanelIds().addAll(monitorFieldStore.defaultPanelIds());
        if (encounter.getAdmitDate() != null) {
            vo.setAdmitDate(encounter.getAdmitDate().toString());
        }

        List<Encounter> patientEncounters = encounterMapper.selectList(new LambdaQueryWrapper<Encounter>()
                .eq(Encounter::getPatientId, encounter.getPatientId())
                .orderByAsc(Encounter::getAdmitDate));
        Map<String, String> visitTypes = new HashMap<String, String>();
        for (Encounter e : patientEncounters) {
            visitTypes.put(e.getId(), visitTypeOf(e));
        }
        List<String> encounterIds = new ArrayList<String>();
        for (Encounter e : patientEncounters) {
            encounterIds.add(e.getId());
        }
        if (encounterIds.isEmpty()) {
            encounterIds.add(encounterId);
            visitTypes.put(encounterId, "in");
        }

        Map<String, List<MonitorSeriesPointVO>> series = new LinkedHashMap<String, List<MonitorSeriesPointVO>>();

        appendBodySeries(series, encounterIds, visitTypes, encounter);
        appendScreenSeries(series, encounterIds, visitTypes);
        appendAssessSeries(series, encounterIds, visitTypes);
        appendLabSeries(series, encounterIds, visitTypes);
        appendNutrientSeries(series, encounterIds, visitTypes);

        vo.setSeries(series);
        vo.setFirstIntervention(resolveFirstIntervention(encounter.getPatientId(), encounterIds));

        // 兼容旧前端字段（逐步废弃）
        List<ClinicBodyMeasure> measures = bodyMeasureMapper.selectList(new LambdaQueryWrapper<ClinicBodyMeasure>()
                .eq(ClinicBodyMeasure::getEncounterId, encounterId)
                .orderByAsc(ClinicBodyMeasure::getMeasureTime));
        for (ClinicBodyMeasure m : measures) {
            vo.getBodyMeasures().add(toBodyVo(m));
        }
        vo.getScreenSeries().add(buildLegacyWeightSeries(measures));
        vo.getScreenSeries().add(buildLegacyBmiSeries(measures));
        vo.getScreenSeries().add(buildLegacyScreenSeries(encounterId));
        vo.getAssessSeries().add(buildLegacyAssessSeries(encounterId));
        vo.getLabSeries().addAll(buildLegacyLabSeries(encounterId));
        List<LabReportVO> labs = labService.listByEncounter(encounterId, null);
        int limit = Math.min(5, labs.size());
        for (int i = 0; i < limit; i++) {
            vo.getRecentLabs().add(labs.get(i));
        }
        return vo;
    }

    private void appendBodySeries(Map<String, List<MonitorSeriesPointVO>> series,
                                  List<String> encounterIds,
                                  Map<String, String> visitTypes,
                                  Encounter current) {
        if (!encounterIds.isEmpty()) {
            List<ClinicBodyMeasure> measures = bodyMeasureMapper.selectList(new LambdaQueryWrapper<ClinicBodyMeasure>()
                    .in(ClinicBodyMeasure::getEncounterId, encounterIds)
                    .orderByAsc(ClinicBodyMeasure::getMeasureTime));
            for (ClinicBodyMeasure m : measures) {
                String vt = visitTypes.get(m.getEncounterId());
                if (m.getHeightCm() != null) {
                    addPoint(series, "height", m.getMeasureTime(), m.getHeightCm(), vt);
                }
                if (m.getWeightKg() != null) {
                    addPoint(series, "weight", m.getMeasureTime(), m.getWeightKg(), vt);
                }
                if (m.getBmi() != null) {
                    addPoint(series, "bmi", m.getMeasureTime(), m.getBmi(), vt);
                }
            }
        }
        if (current.getHeightCm() != null && series.get("height") == null) {
            addPoint(series, "height", current.getCreatedAt(), current.getHeightCm(), "in");
        }
        if (current.getWeightKg() != null) {
            LocalDateTime t = current.getAdmitDate() != null
                    ? current.getAdmitDate().atTime(10, 0) : current.getCreatedAt();
            addPoint(series, "weight", t, current.getWeightKg(), "in");
        }
        if (current.getBmi() != null) {
            LocalDateTime t = current.getAdmitDate() != null
                    ? current.getAdmitDate().atTime(10, 0) : current.getCreatedAt();
            addPoint(series, "bmi", t, current.getBmi(), "in");
        }
    }

    private void appendScreenSeries(Map<String, List<MonitorSeriesPointVO>> series,
                                    List<String> encounterIds,
                                    Map<String, String> visitTypes) {
        List<ScreeningRecord> rows = screeningRecordMapper.selectList(new LambdaQueryWrapper<ScreeningRecord>()
                .in(ScreeningRecord::getEncounterId, encounterIds)
                .ne(ScreeningRecord::getStatus, "void")
                .orderByAsc(ScreeningRecord::getScreenedAt));
        for (ScreeningRecord r : rows) {
            if (r.getScore() == null) {
                continue;
            }
            String fid = screenFieldId(r.getScaleCode(), r.getScaleName());
            if (fid == null) {
                continue;
            }
            addPoint(series, fid, r.getScreenedAt(), r.getScore(), visitTypes.get(r.getEncounterId()));
        }
    }

    private void appendAssessSeries(Map<String, List<MonitorSeriesPointVO>> series,
                                    List<String> encounterIds,
                                    Map<String, String> visitTypes) {
        List<AssessmentRecord> rows = assessmentRecordMapper.selectList(new LambdaQueryWrapper<AssessmentRecord>()
                .in(AssessmentRecord::getEncounterId, encounterIds)
                .ne(AssessmentRecord::getStatus, "void")
                .orderByAsc(AssessmentRecord::getAssessedAt));
        for (AssessmentRecord r : rows) {
            if (r.getScore() == null) {
                continue;
            }
            String fid = screenFieldId(r.getScaleCode(), r.getScaleName());
            if (fid == null) {
                fid = "scr-nrs";
            }
            addPoint(series, fid, r.getAssessedAt(), r.getScore(), visitTypes.get(r.getEncounterId()));
        }
    }

    private void appendLabSeries(Map<String, List<MonitorSeriesPointVO>> series,
                                 List<String> encounterIds,
                                 Map<String, String> visitTypes) {
        List<ClinicLabReport> reports = labReportMapper.selectList(new LambdaQueryWrapper<ClinicLabReport>()
                .in(ClinicLabReport::getEncounterId, encounterIds)
                .orderByAsc(ClinicLabReport::getReportTime));
        if (reports.isEmpty()) {
            return;
        }
        Map<String, ClinicLabReport> reportMap = new HashMap<String, ClinicLabReport>();
        List<String> ids = new ArrayList<String>();
        for (ClinicLabReport r : reports) {
            reportMap.put(r.getId(), r);
            ids.add(r.getId());
        }
        List<ClinicLabItem> items = labItemMapper.selectList(new LambdaQueryWrapper<ClinicLabItem>()
                .in(ClinicLabItem::getReportId, ids)
                .orderByAsc(ClinicLabItem::getSortNo));
        for (ClinicLabItem it : items) {
            String fid = labFieldId(it.getItemCode(), it.getItemName());
            if (fid == null || !StringUtils.hasText(it.getResultValue())) {
                continue;
            }
            ClinicLabReport report = reportMap.get(it.getReportId());
            if (report == null) {
                continue;
            }
            try {
                BigDecimal num = new BigDecimal(it.getResultValue().trim());
                MonitorSeriesPointVO p = point(report.getReportTime(), num.toPlainString(), it.getUnit(), normalizeFlag(it.getFlag()));
                p.setVisitType(visitTypes.get(report.getEncounterId()));
                series.computeIfAbsent(fid, k -> new ArrayList<MonitorSeriesPointVO>()).add(p);
            } catch (Exception ignored) {
                // skip non-numeric
            }
        }
    }

    private void appendNutrientSeries(Map<String, List<MonitorSeriesPointVO>> series,
                                        List<String> encounterIds,
                                        Map<String, String> visitTypes) {
        List<ClinicNutritionSetting> settings = nutritionSettingMapper.selectList(new LambdaQueryWrapper<ClinicNutritionSetting>()
                .in(ClinicNutritionSetting::getEncounterId, encounterIds)
                .eq(ClinicNutritionSetting::getStatus, "active")
                .orderByAsc(ClinicNutritionSetting::getCreatedAt));
        for (ClinicNutritionSetting s : settings) {
            String vt = visitTypes.get(s.getEncounterId());
            LocalDateTime t = s.getCreatedAt();
            addPoint(series, "energy", t, s.getEnergyKcal(), vt);
            addPoint(series, "protein", t, s.getProteinG(), vt);
            addPoint(series, "fat", t, s.getFatG(), vt);
            addPoint(series, "carb", t, s.getCarbG(), vt);
        }
    }

    private String resolveFirstIntervention(String patientId, List<String> encounterIds) {
        ClinicDiagnosis d = diagnosisMapper.selectOne(new LambdaQueryWrapper<ClinicDiagnosis>()
                .in(ClinicDiagnosis::getEncounterId, encounterIds)
                .ne(ClinicDiagnosis::getStatus, "void")
                .eq(ClinicDiagnosis::getSigned, true)
                .orderByAsc(ClinicDiagnosis::getDiagnosedAt)
                .last("LIMIT 1"));
        if (d != null && d.getDiagnosedAt() != null) {
            return DT.format(d.getDiagnosedAt());
        }
        ClinicNutritionSetting s = nutritionSettingMapper.selectOne(new LambdaQueryWrapper<ClinicNutritionSetting>()
                .in(ClinicNutritionSetting::getEncounterId, encounterIds)
                .orderByAsc(ClinicNutritionSetting::getCreatedAt)
                .last("LIMIT 1"));
        if (s != null && s.getCreatedAt() != null) {
            return DT.format(s.getCreatedAt());
        }
        return null;
    }

    private void addPoint(Map<String, List<MonitorSeriesPointVO>> series,
                          String fieldId,
                          LocalDateTime time,
                          BigDecimal value,
                          String visitType) {
        if (value == null) {
            return;
        }
        MonitorSeriesPointVO p = point(time, value.stripTrailingZeros().toPlainString(), null, null);
        p.setVisitType(visitType);
        series.computeIfAbsent(fieldId, k -> new ArrayList<MonitorSeriesPointVO>()).add(p);
    }

    private String visitTypeOf(Encounter e) {
        if (e == null) {
            return "in";
        }
        String status = e.getStatus() == null ? "" : e.getStatus().toLowerCase();
        if (status.contains("out") || status.contains("门诊")) {
            return "out";
        }
        return "in";
    }

    private String screenFieldId(String scaleCode, String scaleName) {
        String blob = ((scaleCode == null ? "" : scaleCode) + " " + (scaleName == null ? "" : scaleName)).toLowerCase();
        if (blob.contains("nrs")) {
            return "scr-nrs";
        }
        if (blob.contains("stamp") || blob.contains("儿童") || blob.contains("成人") || blob.contains("成年人")) {
            return "scr-adult";
        }
        return null;
    }

    private String labFieldId(String code, String name) {
        String c = code == null ? "" : code.toUpperCase();
        String n = name == null ? "" : name;
        if (c.contains("ALB") || n.contains("白蛋白")) {
            return "alb";
        }
        if (c.contains("HGB") || n.contains("血红蛋白")) {
            return "hgb";
        }
        if (n.contains("中性粒") || c.contains("NEUT")) {
            return "neut";
        }
        if (c.contains("PA") || n.contains("前白蛋白")) {
            return "prealb";
        }
        return null;
    }

    private MonitorSeriesVO buildLegacyWeightSeries(List<ClinicBodyMeasure> measures) {
        MonitorSeriesVO s = legacySeries("weight", "体重", "kg");
        for (ClinicBodyMeasure m : measures) {
            if (m.getWeightKg() != null) {
                s.getPoints().add(point(m.getMeasureTime(), m.getWeightKg().toPlainString(), "kg", null));
            }
        }
        return s;
    }

    private MonitorSeriesVO buildLegacyBmiSeries(List<ClinicBodyMeasure> measures) {
        MonitorSeriesVO s = legacySeries("bmi", "BMI", "");
        for (ClinicBodyMeasure m : measures) {
            if (m.getBmi() != null) {
                s.getPoints().add(point(m.getMeasureTime(), m.getBmi().toPlainString(), "", null));
            }
        }
        return s;
    }

    private MonitorSeriesVO buildLegacyScreenSeries(String encounterId) {
        MonitorSeriesVO s = legacySeries("screen", "筛查评分", "分");
        List<ScreeningRecord> rows = screeningRecordMapper.selectList(new LambdaQueryWrapper<ScreeningRecord>()
                .eq(ScreeningRecord::getEncounterId, encounterId)
                .ne(ScreeningRecord::getStatus, "void")
                .orderByAsc(ScreeningRecord::getScreenedAt));
        for (ScreeningRecord r : rows) {
            if (r.getScore() == null) {
                continue;
            }
            MonitorSeriesPointVO p = point(r.getScreenedAt(), r.getScore().toPlainString(), "分", r.getRisk());
            p.setLabel(StringUtils.hasText(r.getScaleName()) ? r.getScaleName() : "筛查");
            s.getPoints().add(p);
        }
        return s;
    }

    private MonitorSeriesVO buildLegacyAssessSeries(String encounterId) {
        MonitorSeriesVO s = legacySeries("assess", "评估评分", "分");
        List<AssessmentRecord> rows = assessmentRecordMapper.selectList(new LambdaQueryWrapper<AssessmentRecord>()
                .eq(AssessmentRecord::getEncounterId, encounterId)
                .ne(AssessmentRecord::getStatus, "void")
                .orderByAsc(AssessmentRecord::getAssessedAt));
        for (AssessmentRecord r : rows) {
            if (r.getScore() == null) {
                continue;
            }
            MonitorSeriesPointVO p = point(r.getAssessedAt(), r.getScore().toPlainString(), "分", r.getRisk());
            p.setLabel(StringUtils.hasText(r.getScaleName()) ? r.getScaleName() : "评估");
            s.getPoints().add(p);
        }
        return s;
    }

    private List<MonitorSeriesVO> buildLegacyLabSeries(String encounterId) {
        List<String> keys = Arrays.asList("ALB", "PA", "GLU", "CREA");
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
                .in(ClinicLabItem::getItemCode, keys)
                .orderByAsc(ClinicLabItem::getSortNo));
        Map<String, MonitorSeriesVO> seriesMap = new LinkedHashMap<String, MonitorSeriesVO>();
        for (String key : keys) {
            seriesMap.put(key, legacySeries(key, legacyLabName(key), legacyLabUnit(key)));
        }
        for (ClinicLabItem it : items) {
            ClinicLabReport report = reportMap.get(it.getReportId());
            if (report == null || !seriesMap.containsKey(it.getItemCode())) {
                continue;
            }
            MonitorSeriesVO ser = seriesMap.get(it.getItemCode());
            MonitorSeriesPointVO p = point(report.getReportTime(), it.getResultValue(),
                    it.getUnit(), normalizeFlag(it.getFlag()));
            p.setLabel(report.getReportName());
            ser.getPoints().add(p);
        }
        List<MonitorSeriesVO> result = new ArrayList<MonitorSeriesVO>();
        for (MonitorSeriesVO ser : seriesMap.values()) {
            if (!ser.getPoints().isEmpty()) {
                result.add(ser);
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

    private MonitorSeriesVO legacySeries(String key, String name, String unit) {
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

    private String legacyLabName(String code) {
        if ("ALB".equals(code)) return "白蛋白";
        if ("PA".equals(code)) return "前白蛋白";
        if ("GLU".equals(code)) return "空腹血糖";
        if ("CREA".equals(code)) return "肌酐";
        return code;
    }

    private String legacyLabUnit(String code) {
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