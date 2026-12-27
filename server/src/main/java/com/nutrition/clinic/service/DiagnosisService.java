package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.ClinicDiagnosisVO;
import com.nutrition.clinic.dto.LabItemVO;
import com.nutrition.clinic.dto.LabReportVO;
import com.nutrition.clinic.dto.SubmitDiagnosisRequest;
import com.nutrition.clinic.entity.AssessmentRecord;
import com.nutrition.clinic.entity.ClinicConsultRecord;
import com.nutrition.clinic.entity.ClinicDiagnosis;
import com.nutrition.clinic.entity.ClinicLabReport;
import com.nutrition.clinic.entity.ClinicMedicalHistory;
import com.nutrition.clinic.entity.ClinicNutritionSetting;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.entity.NutritionDiagnosisDict;
import com.nutrition.clinic.entity.Patient;
import com.nutrition.clinic.entity.ScreeningRecord;
import com.nutrition.clinic.mapper.AssessmentRecordMapper;
import com.nutrition.clinic.mapper.ClinicConsultRecordMapper;
import com.nutrition.clinic.mapper.ClinicDiagnosisMapper;
import com.nutrition.clinic.mapper.ClinicLabReportMapper;
import com.nutrition.clinic.mapper.ClinicMedicalHistoryMapper;
import com.nutrition.clinic.mapper.ClinicNutritionSettingMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import com.nutrition.clinic.mapper.NutritionDiagnosisDictMapper;
import com.nutrition.clinic.mapper.PatientMapper;
import com.nutrition.clinic.mapper.ScreeningRecordMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import javax.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class DiagnosisService {

    private final NutritionDiagnosisDictMapper dictMapper;
    private final ClinicDiagnosisMapper diagnosisMapper;
    private final EncounterMapper encounterMapper;
    private final ScreeningRecordMapper screeningRecordMapper;
    private final AssessmentRecordMapper assessmentRecordMapper;
    private final PatientMapper patientMapper;
    private final ClinicMedicalHistoryMapper medicalHistoryMapper;
    private final ClinicConsultRecordMapper consultRecordMapper;
    private final ClinicLabReportMapper labReportMapper;
    private final ClinicNutritionSettingMapper nutritionSettingMapper;
    private final DiagnosisDictStore diagnosisDictStore;
    private final DiagnosisTemplateStore diagnosisTemplateStore;
    private final LabService labService;

    public DiagnosisService(NutritionDiagnosisDictMapper dictMapper,
                            ClinicDiagnosisMapper diagnosisMapper,
                            EncounterMapper encounterMapper,
                            ScreeningRecordMapper screeningRecordMapper,
                            AssessmentRecordMapper assessmentRecordMapper,
                            PatientMapper patientMapper,
                            ClinicMedicalHistoryMapper medicalHistoryMapper,
                            ClinicConsultRecordMapper consultRecordMapper,
                            ClinicLabReportMapper labReportMapper,
                            ClinicNutritionSettingMapper nutritionSettingMapper,
                            DiagnosisDictStore diagnosisDictStore,
                            DiagnosisTemplateStore diagnosisTemplateStore,
                            LabService labService) {
        this.dictMapper = dictMapper;
        this.diagnosisMapper = diagnosisMapper;
        this.encounterMapper = encounterMapper;
        this.screeningRecordMapper = screeningRecordMapper;
        this.assessmentRecordMapper = assessmentRecordMapper;
        this.patientMapper = patientMapper;
        this.medicalHistoryMapper = medicalHistoryMapper;
        this.consultRecordMapper = consultRecordMapper;
        this.labReportMapper = labReportMapper;
        this.nutritionSettingMapper = nutritionSettingMapper;
        this.diagnosisDictStore = diagnosisDictStore;
        this.diagnosisTemplateStore = diagnosisTemplateStore;
        this.labService = labService;
    }

    public List<Map<String, Object>> listTemplates() {
        return diagnosisTemplateStore.listPublic();
    }

    public List<Map<String, Object>> listDict(String keyword, String category) {
        Map<String, NutritionDiagnosisDict> dbByCode = new LinkedHashMap<String, NutritionDiagnosisDict>();
        List<NutritionDiagnosisDict> dbRows = dictMapper.selectList(new LambdaQueryWrapper<NutritionDiagnosisDict>()
                .eq(NutritionDiagnosisDict::getEnabled, true)
                .orderByAsc(NutritionDiagnosisDict::getSortNo));
        for (NutritionDiagnosisDict row : dbRows) {
            dbByCode.put(row.getIcdCode(), row);
        }
        List<Map<String, Object>> list = new ArrayList<Map<String, Object>>();
        String kw = StringUtils.hasText(keyword) ? keyword.trim().toLowerCase() : "";
        String catFilter = StringUtils.hasText(category) ? category.trim() : "";
        for (Map<String, Object> base : diagnosisDictStore.dictRows()) {
            String code = String.valueOf(base.get("icdCode"));
            String name = String.valueOf(base.get("name"));
            String cat = String.valueOf(base.get("category"));
            NutritionDiagnosisDict db = dbByCode.get(code);
            if (db != null) {
                name = db.getName();
                cat = db.getCategory();
            }
            if (StringUtils.hasText(catFilter) && !catFilter.equals(cat)) {
                continue;
            }
            if (StringUtils.hasText(kw)) {
                if (!code.toLowerCase().contains(kw) && !name.toLowerCase().contains(kw)) {
                    continue;
                }
            }
            Map<String, Object> item = new LinkedHashMap<String, Object>();
            item.put("icdCode", code);
            item.put("name", name);
            item.put("category", cat);
            item.put("suggestedBasis", resolveSuggestedBasis(code, name));
            list.add(item);
        }
        return list;
    }

    public List<String> listCategories() {
        List<String> cats = new ArrayList<String>();
        for (Map<String, Object> row : diagnosisDictStore.dictRows()) {
            String cat = row.get("category") == null ? "" : String.valueOf(row.get("category"));
            if (StringUtils.hasText(cat) && !cats.contains(cat)) {
                cats.add(cat);
            }
        }
        return cats;
    }

    public List<ClinicDiagnosisVO> listByEncounter(String encounterId) {
        List<ClinicDiagnosis> rows = diagnosisMapper.selectList(new LambdaQueryWrapper<ClinicDiagnosis>()
                .eq(ClinicDiagnosis::getEncounterId, encounterId)
                .orderByDesc(ClinicDiagnosis::getDiagnosedAt));
        List<ClinicDiagnosisVO> list = new ArrayList<ClinicDiagnosisVO>();
        for (ClinicDiagnosis row : rows) {
            list.add(toVo(row));
        }
        return list;
    }

    public ClinicDiagnosisVO getById(String id) {
        ClinicDiagnosis row = diagnosisMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "诊断记录不存在");
        }
        return toVo(row);
    }

    @Transactional
    public ClinicDiagnosisVO submit(String encounterId, SubmitDiagnosisRequest req, HttpServletRequest request) {
        Encounter encounter = encounterMapper.selectById(encounterId);
        if (encounter == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        NutritionDiagnosisDict dict = dictMapper.selectById(req.getIcdCode().trim());
        if (dict == null || Boolean.FALSE.equals(dict.getEnabled())) {
            throw new BusinessException(400, "诊断编码不存在或已停用");
        }

        ClinicDiagnosis row = new ClinicDiagnosis();
        row.setId(UUID.randomUUID().toString().replace("-", ""));
        row.setEncounterId(encounterId);
        row.setPatientId(encounter.getPatientId());
        row.setIcdCode(dict.getIcdCode());
        row.setIcdName(dict.getName());
        row.setCategory(dict.getCategory());
        row.setBasis(req.getBasis() == null ? "" : req.getBasis().trim());
        row.setSigned(Boolean.TRUE.equals(req.getSigned()));
        row.setStatus("submitted");
        row.setOperatorId((String) request.getAttribute(AuthInterceptor.ATTR_USER_ID));
        row.setOperatorName((String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME));
        row.setDiagnosedAt(LocalDateTime.now());
        row.setCreatedAt(LocalDateTime.now());
        diagnosisMapper.insert(row);

        encounter.setDiagnosisSummary(dict.getName());
        encounterMapper.updateById(encounter);
        return toVo(row);
    }

    @Transactional
    public ClinicDiagnosisVO sign(String id) {
        ClinicDiagnosis row = diagnosisMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "诊断记录不存在");
        }
        if ("void".equals(row.getStatus())) {
            throw new BusinessException(400, "已作废记录不可签名");
        }
        row.setSigned(true);
        diagnosisMapper.updateById(row);
        return toVo(row);
    }

    @Transactional
    public void voidRecord(String id) {
        ClinicDiagnosis row = diagnosisMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "诊断记录不存在");
        }
        row.setStatus("void");
        diagnosisMapper.updateById(row);
    }

    /** 可供「插入诊疗数据」的多来源摘要（对齐原型 clinical-picker） */
    public Map<String, Object> clinicalSnippets(String encounterId) {
        Encounter encounter = encounterMapper.selectById(encounterId);
        if (encounter == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        Patient patient = patientMapper.selectById(encounter.getPatientId());

        List<Map<String, Object>> basics = new ArrayList<Map<String, Object>>();
        appendClinicalKv(basics, "b-name", "姓名", patient != null ? clean(patient.getName()) : "-");
        appendClinicalKv(basics, "b-sex", "性别", patient != null ? clean(patient.getSex()) : "-");
        appendClinicalKv(basics, "b-age", "年龄", formatEncounterAge(encounter));
        appendClinicalKv(basics, "b-height", "身高", formatMeasure(encounter.getHeightCm(), "cm"));
        appendClinicalKv(basics, "b-weight", "体重", formatMeasure(encounter.getWeightKg(), "kg"));
        appendClinicalKv(basics, "b-bmi", "BMI", encounter.getBmi() == null ? "-" : encounter.getBmi().stripTrailingZeros().toPlainString());
        appendClinicalKv(basics, "b-tags", "标签", formatEncounterTags(encounter.getTagsJson()));
        appendClinicalKv(basics, "b-dept", "科室", clean(encounter.getDeptName()));
        appendClinicalKv(basics, "b-ward", "病区", clean(encounter.getWardName()));
        appendClinicalKv(basics, "b-admit", "入院诊断", clean(encounter.getAdmitDiagnosis()));

        List<Map<String, Object>> histories = new ArrayList<Map<String, Object>>();
        ClinicMedicalHistory history = medicalHistoryMapper.selectById(encounterId);
        if (history != null) {
            LocalDateTime histAt = history.getSyncTime() != null ? history.getSyncTime() : history.getUpdatedAt();
            appendHistory(histories, "chief", "主诉", history.getChiefComplaint(), histAt);
            appendHistory(histories, "present", "现病史", history.getPresentIllness(), histAt);
            appendHistory(histories, "past", "既往史", history.getPastHistory(), histAt);
            appendHistory(histories, "allergy", "过敏史", history.getAllergyHistory(), histAt);
            appendHistory(histories, "family", "家族史", history.getFamilyHistory(), histAt);
            appendHistory(histories, "exam", "体检", history.getPhysicalExam(), histAt);
            appendHistory(histories, "course", "病程", history.getCourseRecord(), histAt);
            appendHistory(histories, "advice", "建议", history.getAdvice(), histAt);
            appendHistory(histories, "marriage", "婚姻史", history.getMarriageHistory(), histAt);
        }

        List<ScreeningRecord> screens = screeningRecordMapper.selectList(new LambdaQueryWrapper<ScreeningRecord>()
                .eq(ScreeningRecord::getEncounterId, encounterId)
                .ne(ScreeningRecord::getStatus, "void")
                .orderByDesc(ScreeningRecord::getScreenedAt));
        List<AssessmentRecord> assesses = assessmentRecordMapper.selectList(new LambdaQueryWrapper<AssessmentRecord>()
                .eq(AssessmentRecord::getEncounterId, encounterId)
                .ne(AssessmentRecord::getStatus, "void")
                .orderByDesc(AssessmentRecord::getAssessedAt));

        List<Map<String, Object>> screenList = new ArrayList<Map<String, Object>>();
        for (ScreeningRecord s : screens) {
            Map<String, Object> m = new HashMap<String, Object>();
            m.put("id", s.getId());
            m.put("type", "screening");
            m.put("title", s.getScaleName());
            m.put("tool", shortName(s.getScaleCode(), s.getScaleName()));
            m.put("score", s.getScore() == null ? "" : s.getScore().stripTrailingZeros().toPlainString());
            m.put("result", clean(s.getResultText()));
            m.put("dept", "-");
            m.put("text", formatScreen(s));
            m.put("at", s.getScreenedAt());
            screenList.add(m);
        }
        List<Map<String, Object>> assessList = new ArrayList<Map<String, Object>>();
        for (AssessmentRecord a : assesses) {
            Map<String, Object> m = new HashMap<String, Object>();
            m.put("id", a.getId());
            m.put("type", "assessment");
            m.put("title", a.getScaleName());
            m.put("tool", shortName(a.getScaleCode(), a.getScaleName()));
            m.put("score", a.getScore() == null ? "" : a.getScore().stripTrailingZeros().toPlainString());
            m.put("result", clean(a.getResultText()));
            m.put("dept", "-");
            m.put("text", formatAssess(a));
            m.put("at", a.getAssessedAt());
            assessList.add(m);
        }

        List<Map<String, Object>> consultList = new ArrayList<Map<String, Object>>();
        List<ClinicConsultRecord> consults = consultRecordMapper.selectList(new LambdaQueryWrapper<ClinicConsultRecord>()
                .eq(ClinicConsultRecord::getEncounterId, encounterId)
                .ne(ClinicConsultRecord::getStatus, "void")
                .orderByDesc(ClinicConsultRecord::getConsultTime));
        for (ClinicConsultRecord c : consults) {
            Map<String, Object> m = new HashMap<String, Object>();
            m.put("id", c.getId());
            m.put("type", "consult");
            m.put("title", "会诊意见");
            m.put("text", "会诊意见：" + clean(c.getContent()) + "；");
            m.put("at", c.getConsultTime());
            consultList.add(m);
        }

        List<Map<String, Object>> diagList = new ArrayList<Map<String, Object>>();
        List<ClinicDiagnosis> diags = diagnosisMapper.selectList(new LambdaQueryWrapper<ClinicDiagnosis>()
                .eq(ClinicDiagnosis::getEncounterId, encounterId)
                .ne(ClinicDiagnosis::getStatus, "void")
                .orderByDesc(ClinicDiagnosis::getDiagnosedAt));
        for (ClinicDiagnosis d : diags) {
            Map<String, Object> m = new HashMap<String, Object>();
            m.put("id", d.getId());
            m.put("type", "diagnosis");
            m.put("title", d.getIcdName());
            m.put("text", "营养诊断：" + clean(d.getIcdName()) + "（" + clean(d.getIcdCode()) + "），依据：" + clean(d.getBasis()) + "；");
            m.put("at", d.getDiagnosedAt());
            diagList.add(m);
        }

        List<Map<String, Object>> labReports = new ArrayList<Map<String, Object>>();
        List<LabReportVO> labs = labService.listByEncounter(encounterId, null);
        for (LabReportVO lab : labs) {
            if ("已作废".equals(lab.getStatus())) {
                continue;
            }
            Map<String, Object> report = new LinkedHashMap<String, Object>();
            report.put("id", lab.getId());
            report.put("title", lab.getReportName() != null ? lab.getReportName() : lab.getTitle());
            report.put("time", lab.getReportTime());
            List<Map<String, Object>> items = new ArrayList<Map<String, Object>>();
            List<LabItemVO> labItems = lab.getItems() == null ? new ArrayList<LabItemVO>() : lab.getItems();
            for (LabItemVO it : labItems) {
                Map<String, Object> row = new LinkedHashMap<String, Object>();
                row.put("id", it.getId());
                row.put("name", it.getItemName());
                row.put("value", it.getResultValue());
                row.put("unit", it.getUnit());
                row.put("ref", it.getRefRange());
                row.put("tip", labFlagTip(it.getFlag()));
                row.put("text", formatLabItem(it));
                items.add(row);
            }
            if (items.isEmpty()) {
                Map<String, Object> row = new LinkedHashMap<String, Object>();
                String summary = StringUtils.hasText(lab.getSummary()) ? lab.getSummary() : "未见明细";
                row.put("id", lab.getId() + "-sum");
                row.put("text", "检验：" + clean(lab.getReportName()) + "，摘要：" + clean(summary) + "；");
                items.add(row);
            }
            report.put("items", items);
            labReports.add(report);
        }

        List<Map<String, Object>> settingList = new ArrayList<Map<String, Object>>();
        List<ClinicNutritionSetting> settings = nutritionSettingMapper.selectList(new LambdaQueryWrapper<ClinicNutritionSetting>()
                .eq(ClinicNutritionSetting::getEncounterId, encounterId)
                .eq(ClinicNutritionSetting::getStatus, "active")
                .orderByDesc(ClinicNutritionSetting::getCreatedAt)
                .last("LIMIT 1"));
        for (ClinicNutritionSetting s : settings) {
            Map<String, Object> m = new HashMap<String, Object>();
            m.put("id", s.getId());
            m.put("type", "setting");
            m.put("title", "当前营养设定");
            StringBuilder sb = new StringBuilder();
            sb.append("营养设定").append("\n");
            sb.append("能量：").append(num(s.getEnergyKcal())).append(" kcal\n");
            sb.append("蛋白：").append(num(s.getProteinG())).append(" g\n");
            sb.append("脂肪：").append(num(s.getFatG())).append(" g\n");
            sb.append("碳水：").append(num(s.getCarbG())).append(" g");
            if (s.getCreatedAt() != null) {
                sb.append("\n制定时间：").append(formatClinicalTime(s.getCreatedAt()));
            }
            m.put("text", sb.toString());
            m.put("at", s.getCreatedAt());
            settingList.add(m);
        }

        Map<String, Object> result = new HashMap<String, Object>();
        result.put("basics", basics);
        result.put("histories", histories);
        result.put("screenings", screenList);
        result.put("assessments", assessList);
        result.put("consults", consultList);
        result.put("diagnoses", diagList);
        result.put("labReports", labReports);
        result.put("settings", settingList);
        return result;
    }

    private String labFlagTip(String flag) {
        if (!StringUtils.hasText(flag)) {
            return "";
        }
        String f = flag.trim();
        if ("L".equalsIgnoreCase(f) || "偏低".equals(f)) {
            return "偏低";
        }
        if ("H".equalsIgnoreCase(f) || "偏高".equals(f)) {
            return "偏高";
        }
        return "";
    }

    private String formatLabItem(LabItemVO it) {
        String tip = StringUtils.hasText(labFlagTip(it.getFlag())) ? "（" + labFlagTip(it.getFlag()) + "）" : "";
        StringBuilder sb = new StringBuilder();
        sb.append(clean(it.getItemName())).append("：")
                .append(clean(it.getResultValue()));
        if (StringUtils.hasText(it.getUnit())) {
            sb.append(" ").append(it.getUnit().trim());
        }
        sb.append(tip);
        if (StringUtils.hasText(it.getRefRange())) {
            sb.append("\n参考：").append(it.getRefRange().trim());
        }
        return sb.toString();
    }

    private void appendClinicalKv(List<Map<String, Object>> list, String id, String label, String value) {
        Map<String, Object> m = new HashMap<String, Object>();
        m.put("id", id);
        m.put("type", "basic");
        m.put("label", label);
        m.put("title", label);
        m.put("text", label + "：" + (StringUtils.hasText(value) ? value : "-") + "；");
        list.add(m);
    }

    private String formatEncounterAge(Encounter encounter) {
        if (encounter == null) {
            return "-";
        }
        Integer years = encounter.getAgeYears();
        Integer months = encounter.getAgeMonths();
        if (years == null && months == null) {
            return "-";
        }
        StringBuilder sb = new StringBuilder();
        if (years != null) {
            sb.append(years).append("岁");
        }
        if (months != null) {
            sb.append(months).append("月");
        }
        return sb.length() > 0 ? sb.toString() : "-";
    }

    private String formatMeasure(java.math.BigDecimal v, String unit) {
        if (v == null) {
            return "-";
        }
        return v.stripTrailingZeros().toPlainString() + unit;
    }

    private String formatEncounterTags(String tagsJson) {
        if (!StringUtils.hasText(tagsJson)) {
            return "-";
        }
        String raw = tagsJson.trim();
        if (raw.startsWith("[") && raw.endsWith("]")) {
            raw = raw.replaceAll("[\\[\\]\"]", "").trim();
            if (!StringUtils.hasText(raw)) {
                return "-";
            }
            return raw.replace(",", "、");
        }
        return raw;
    }

    private void appendHistory(List<Map<String, Object>> list, String id, String title, String text, Object at) {
        if (!StringUtils.hasText(text)) return;
        Map<String, Object> m = new HashMap<String, Object>();
        m.put("id", id);
        m.put("type", "history");
        m.put("title", title);
        m.put("text", title + "：" + clean(text) + "；");
        m.put("at", at);
        list.add(m);
    }

    private String resolveSuggestedBasis(String code, String name) {
        String tpl = diagnosisDictStore.suggestedBasis(code);
        if (StringUtils.hasText(tpl)) {
            return tpl;
        }
        return defaultBasisFor(code, name);
    }

    private String defaultBasisFor(String code, String name) {
        return "结合患者临床表现及相关营养筛查、评估与检验结果，符合「" + clean(name) + "」诊断；";
    }

    private String num(java.math.BigDecimal v) {
        return v == null ? "-" : v.stripTrailingZeros().toPlainString();
    }

    private String formatScreen(ScreeningRecord s) {
        String score = s.getScore() == null ? "" : s.getScore().stripTrailingZeros().toPlainString();
        StringBuilder sb = new StringBuilder();
        sb.append(shortName(s.getScaleCode(), s.getScaleName()));
        if (StringUtils.hasText(score)) {
            sb.append("\n分数：").append(score);
        }
        sb.append("\n结果：").append(clean(s.getResultText()));
        sb.append("\n筛查时间：").append(formatClinicalTime(s.getScreenedAt()));
        return sb.toString();
    }

    private String formatAssess(AssessmentRecord a) {
        String score = a.getScore() == null ? "" : a.getScore().stripTrailingZeros().toPlainString();
        StringBuilder sb = new StringBuilder();
        sb.append(shortName(a.getScaleCode(), a.getScaleName()));
        if (StringUtils.hasText(score)) {
            sb.append("\n分数：").append(score);
        }
        sb.append("\n结果：").append(clean(a.getResultText()));
        sb.append("\n评估时间：").append(formatClinicalTime(a.getAssessedAt()));
        return sb.toString();
    }

    private String formatClinicalTime(java.time.LocalDateTime t) {
        if (t == null) {
            return "-";
        }
        String yy = String.valueOf(t.getYear()).substring(2);
        String mm = String.format("%02d", t.getMonthValue());
        String dd = String.format("%02d", t.getDayOfMonth());
        String hh = String.format("%02d", t.getHour());
        String mi = String.format("%02d", t.getMinute());
        return yy + "/" + mm + "/" + dd + " " + hh + ":" + mi;
    }

    private String shortName(String code, String name) {
        if (!StringUtils.hasText(code)) {
            return StringUtils.hasText(name) ? name : "-";
        }
        String c = code.trim().toLowerCase();
        if ("nrs2002".equals(c) || "nrs2002-inpatient".equals(c)) return "NRS2002";
        if ("must".equals(c)) return "MUST";
        if ("mna-sf".equals(c) || "mna-sf-chas".equals(c)) return "MNA-SF";
        if ("mna".equals(c)) return "MNA";
        if ("nutric".equals(c)) return "Nutric";
        if ("pg-sga".equals(c)) return "PG-SGA";
        if ("glim".equals(c)) return "GLIM";
        if ("sarc-f".equals(c)) return "SARC-F";
        if ("sga".equals(c)) return "SGA";
        if (StringUtils.hasText(name) && name.toUpperCase().contains("NRS")) return "NRS2002";
        return StringUtils.hasText(name) ? name : code;
    }

    private String clean(String text) {
        if (!StringUtils.hasText(text)) return "-";
        return text.replaceAll("^[，,;；\\s]+", "").replaceAll("[。；;]+$", "");
    }

    private ClinicDiagnosisVO toVo(ClinicDiagnosis row) {
        ClinicDiagnosisVO vo = new ClinicDiagnosisVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setPatientId(row.getPatientId());
        vo.setIcdCode(row.getIcdCode());
        vo.setIcdName(row.getIcdName());
        vo.setCategory(row.getCategory());
        vo.setBasis(row.getBasis());
        vo.setSigned(row.getSigned());
        vo.setStatus(row.getStatus());
        vo.setOperatorId(row.getOperatorId());
        vo.setOperatorName(row.getOperatorName());
        vo.setDiagnosedAt(row.getDiagnosedAt());
        return vo;
    }
}
