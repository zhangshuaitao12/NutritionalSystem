package com.nutrition.clinic.service;

import com.nutrition.clinic.dto.AssessmentRecordVO;
import com.nutrition.clinic.dto.ClinicDiagnosisVO;
import com.nutrition.clinic.dto.ClinicOrderVO;
import com.nutrition.clinic.dto.ClinicSettingVO;
import com.nutrition.clinic.dto.ConsultRecordVO;
import com.nutrition.clinic.dto.EduRecordVO;
import com.nutrition.clinic.dto.EncounterVO;
import com.nutrition.clinic.dto.LabItemVO;
import com.nutrition.clinic.dto.LabReportVO;
import com.nutrition.clinic.dto.RoundRecordVO;
import com.nutrition.clinic.dto.ScreeningRecordVO;
import com.nutrition.clinic.dto.TimelineEventVO;
import com.nutrition.clinic.dto.TimelineFieldVO;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

@Service
public class TimelineService {

    private static final DateTimeFormatter DT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final EncounterService encounterService;
    private final ScreeningService screeningService;
    private final AssessmentService assessmentService;
    private final DiagnosisService diagnosisService;
    private final TherapyService therapyService;
    private final RoundService roundService;
    private final ConsultService consultService;
    private final EducationService educationService;
    private final LabService labService;

    public TimelineService(EncounterService encounterService,
                           ScreeningService screeningService,
                           AssessmentService assessmentService,
                           DiagnosisService diagnosisService,
                           TherapyService therapyService,
                           RoundService roundService,
                           ConsultService consultService,
                           EducationService educationService,
                           LabService labService) {
        this.encounterService = encounterService;
        this.screeningService = screeningService;
        this.assessmentService = assessmentService;
        this.diagnosisService = diagnosisService;
        this.therapyService = therapyService;
        this.roundService = roundService;
        this.consultService = consultService;
        this.educationService = educationService;
        this.labService = labService;
    }

    public List<TimelineEventVO> listByEncounter(String encounterId) {
        EncounterVO encounter = encounterService.getById(encounterId);

        List<TimelineEventVO> list = new ArrayList<TimelineEventVO>();
        pushAdmit(list, encounter);

        for (ScreeningRecordVO r : screeningService.listByEncounter(encounterId)) {
            pushScreen(list, r, encounter.getDeptName());
        }
        for (AssessmentRecordVO r : assessmentService.listByEncounter(encounterId)) {
            pushAssess(list, r, encounter.getDeptName());
        }
        for (ClinicDiagnosisVO r : diagnosisService.listByEncounter(encounterId)) {
            if ("void".equals(r.getStatus())) {
                continue;
            }
            pushDiagnosis(list, r, encounter.getDeptName());
        }
        for (ClinicSettingVO s : therapyService.listSettings(encounterId)) {
            pushSetting(list, s);
        }
        for (ClinicOrderVO o : therapyService.listOrders(encounterId, null, null, null)) {
            if ("void".equals(o.getStatus())) {
                continue;
            }
            pushOrder(list, o);
        }
        for (RoundRecordVO r : roundService.listRecords(encounterId)) {
            pushRound(list, r);
        }
        for (ConsultRecordVO r : consultService.listRecords(encounterId)) {
            pushConsult(list, r);
        }
        for (EduRecordVO r : educationService.listByEncounter(encounterId)) {
            pushEdu(list, r);
        }
        for (LabReportVO r : labService.listByEncounter(encounterId, null)) {
            if ("已作废".equals(r.getStatus())) {
                continue;
            }
            pushLab(list, r);
        }

        Collections.sort(list, new Comparator<TimelineEventVO>() {
            @Override
            public int compare(TimelineEventVO a, TimelineEventVO b) {
                int c = nullSafe(b.getTime()).compareTo(nullSafe(a.getTime()));
                if (c != 0) {
                    return c;
                }
                return nullSafe(b.getId()).compareTo(nullSafe(a.getId()));
            }
        });
        return list;
    }

    private void pushAdmit(List<TimelineEventVO> list, EncounterVO e) {
        if (e.getAdmitDate() == null) {
            return;
        }
        TimelineEventVO ev = base("admit-" + e.getId(), "admit", "入院", "admit", "");
        String time = e.getAdmitDate().toString() + " 00:00:00";
        fillTime(ev, time);
        ev.setTitle("入院同步");
        ev.setSummary("患者信息接入营养系统");
        ev.setOperator("-");
        ev.setDept(nullSafe(e.getDeptName(), "-"));
        ev.setStatus("完成");
        ev.getFields().add(field("入院诊断", nullSafe(e.getAdmitDiagnosis(), "-")));
        ev.getFields().add(field("病区/床号",
                nullSafe(e.getWardName(), "-") + " / " + nullSafe(e.getBedNo(), "-")));
        list.add(ev);
    }

    private void pushScreen(List<TimelineEventVO> list, ScreeningRecordVO r, String dept) {
        TimelineEventVO ev = base("screen-" + r.getId(), "screen", "筛查", "screen", "screen");
        fillTime(ev, formatDt(r.getScreenedAt()));
        ev.setTitle(nullSafe(r.getScaleName(), "营养筛查"));
        String scorePart = r.getScore() != null ? "评分 " + r.getScore() + " · " : "";
        ev.setSummary(scorePart + nullSafe(r.getResultText(), ""));
        ev.setOperator(nullSafe(r.getOperatorName(), "-"));
        ev.setDept(nullSafe(dept, "-"));
        ev.setStatus(statusLabel(r.getStatus()));
        ev.getFields().add(field("量表", nullSafe(r.getScaleName(), "-")));
        ev.getFields().add(field("评分", r.getScore() != null ? String.valueOf(r.getScore()) : "-"));
        ev.getFields().add(field("结论", nullSafe(r.getResultText(), "-")));
        ev.getFields().add(field("风险", riskLabel(r.getRisk())));
        list.add(ev);
    }

    private void pushAssess(List<TimelineEventVO> list, AssessmentRecordVO r, String dept) {
        TimelineEventVO ev = base("assess-" + r.getId(), "assess", "评估", "assess", "assess");
        fillTime(ev, formatDt(r.getAssessedAt()));
        ev.setTitle(nullSafe(r.getScaleName(), "营养评估"));
        String scorePart = r.getScore() != null ? "评分 " + r.getScore() + " · " : "";
        ev.setSummary(scorePart + nullSafe(r.getResultText(), ""));
        ev.setOperator(nullSafe(r.getOperatorName(), "-"));
        ev.setDept(nullSafe(dept, "-"));
        ev.setStatus(statusLabel(r.getStatus()));
        ev.getFields().add(field("量表", nullSafe(r.getScaleName(), "-")));
        ev.getFields().add(field("评分", r.getScore() != null ? String.valueOf(r.getScore()) : "-"));
        ev.getFields().add(field("结论", nullSafe(r.getResultText(), "-")));
        list.add(ev);
    }

    private void pushDiagnosis(List<TimelineEventVO> list, ClinicDiagnosisVO r, String dept) {
        TimelineEventVO ev = base("diag-" + r.getId(), "diagnosis", "诊断", "diagnosis", "diagnosis");
        fillTime(ev, formatDt(r.getDiagnosedAt()));
        String name = nullSafe(r.getIcdName(), "营养诊断");
        ev.setTitle(name);
        ev.setSummary(clip(r.getBasis(), 80));
        ev.setOperator(nullSafe(r.getOperatorName(), "-"));
        ev.setDept(nullSafe(dept, "-"));
        ev.setStatus(Boolean.TRUE.equals(r.getSigned()) ? "已签名" : statusLabel(r.getStatus()));
        ev.getFields().add(field("诊断", name + (StringUtils.hasText(r.getIcdCode()) ? "（" + r.getIcdCode() + "）" : "")));
        ev.getFields().add(field("依据", nullSafe(r.getBasis(), "-")));
        ev.getFields().add(field("签名", Boolean.TRUE.equals(r.getSigned()) ? "已签名" : "未签名"));
        list.add(ev);
    }

    private void pushSetting(List<TimelineEventVO> list, ClinicSettingVO s) {
        TimelineEventVO ev = base("setting-" + s.getId(), "treat", "治疗", "treat", "treat");
        fillTime(ev, formatDt(s.getCreatedAt()));
        ev.setTitle("营养设定");
        ev.setSummary("能量 " + num(s.getEnergyKcal()) + " kcal · 蛋白 " + num(s.getProteinG()) + " g · "
                + statusLabel(s.getStatus()));
        ev.setOperator(nullSafe(s.getOperatorName(), "-"));
        ev.setDept("营养科");
        ev.setStatus(statusLabel(s.getStatus()));
        ev.getFields().add(field("能量", s.getEnergyKcal() != null ? s.getEnergyKcal() + " kcal" : "-"));
        ev.getFields().add(field("蛋白", s.getProteinG() != null ? s.getProteinG() + " g" : "-"));
        ev.getFields().add(field("脂肪", s.getFatG() != null ? s.getFatG() + " g" : "-"));
        ev.getFields().add(field("碳水", s.getCarbG() != null ? s.getCarbG() + " g" : "-"));
        ev.getFields().add(field("状态", statusLabel(s.getStatus())));
        if (StringUtils.hasText(s.getRemark())) {
            ev.getFields().add(field("备注", s.getRemark()));
        }
        list.add(ev);
    }

    private void pushOrder(List<TimelineEventVO> list, ClinicOrderVO o) {
        TimelineEventVO ev = base("order-" + o.getId(), "treat", "治疗", "treat", "treat");
        fillTime(ev, formatDt(o.getOrderedAt()));
        String typeLabel = orderTypeLabel(o.getOrderType());
        ev.setTitle(typeLabel + (StringUtils.hasText(o.getCategory()) ? " · " + o.getCategory() : ""));
        String items = orderItemsText(o);
        ev.setSummary(items + (StringUtils.hasText(o.getStatus()) ? " · " + statusLabel(o.getStatus()) : ""));
        ev.setOperator(nullSafe(o.getOperatorName(), "-"));
        ev.setDept("营养科");
        ev.setStatus(statusLabel(o.getStatus()));
        ev.getFields().add(field("类型", typeLabel + " / " + nullSafe(o.getCategory(), "-")));
        ev.getFields().add(field("项目", items));
        ev.getFields().add(field("用法", nullSafe(o.getUsageSummary(), "-")));
        ev.getFields().add(field("状态", statusLabel(o.getStatus())));
        ev.getFields().add(field("签名", Boolean.TRUE.equals(o.getSigned()) ? "已签名" : "未签名"));
        list.add(ev);
    }

    private void pushRound(List<TimelineEventVO> list, RoundRecordVO r) {
        TimelineEventVO ev = base("round-" + r.getId(), "round", "查房", "round", "round");
        fillTime(ev, formatDt(r.getRoundTime()));
        ev.setTitle("查房登记");
        ev.setSummary(clip(r.getContent(), 90));
        ev.setOperator(nullSafe(r.getOperatorName(), "-"));
        ev.setDept(nullSafe(r.getDeptName(), "-"));
        ev.setStatus(Boolean.TRUE.equals(r.getSigned()) ? "已签名" : statusLabel(r.getStatus()));
        ev.getFields().add(field("内容", nullSafe(r.getContent(), "-")));
        int ae = r.getAdverseEvents() == null ? 0 : r.getAdverseEvents().size();
        ev.getFields().add(field("不良事件", ae > 0 ? ae + " 条" : "无"));
        ev.getFields().add(field("签名", Boolean.TRUE.equals(r.getSigned()) ? "已签名" : "未签名"));
        list.add(ev);
    }

    private void pushConsult(List<TimelineEventVO> list, ConsultRecordVO r) {
        TimelineEventVO ev = base("consult-" + r.getId(), "consult", "会诊", "consult", "consult");
        fillTime(ev, formatDt(r.getConsultTime()));
        ev.setTitle("会诊意见");
        ev.setSummary(clip(r.getContent(), 90));
        ev.setOperator(nullSafe(r.getOperatorName(), "-"));
        ev.setDept(nullSafe(r.getDeptName(), "-"));
        ev.setStatus(Boolean.TRUE.equals(r.getSigned()) ? "已签名" : statusLabel(r.getStatus()));
        ev.getFields().add(field("意见", nullSafe(r.getContent(), "-")));
        ev.getFields().add(field("同步院方", Boolean.TRUE.equals(r.getSynced()) ? "已同步" : "未同步"));
        ev.getFields().add(field("签名", Boolean.TRUE.equals(r.getSigned()) ? "已签名" : "未签名"));
        list.add(ev);
    }

    private void pushEdu(List<TimelineEventVO> list, EduRecordVO r) {
        TimelineEventVO ev = base("edu-" + r.getId(), "edu", "宣教", "edu", "edu");
        fillTime(ev, formatDt(r.getEduTime()));
        ev.setTitle(nullSafe(r.getTitle(), r.getTypeLabel()));
        String summary = nullSafe(r.getTypeLabel(), "营养宣教");
        if (StringUtils.hasText(r.getDescription())) {
            summary = summary + " · " + r.getDescription();
        }
        ev.setSummary(clip(summary, 90));
        ev.setOperator(nullSafe(r.getOperatorName(), "-"));
        ev.setDept(nullSafe(r.getDeptName(), "-"));
        ev.setStatus("完成");
        ev.getFields().add(field("类型", nullSafe(r.getTypeLabel(), "-")));
        ev.getFields().add(field("标题", nullSafe(r.getTitle(), "-")));
        ev.getFields().add(field("内容", clip(r.getContent(), 200)));
        list.add(ev);
    }

    private void pushLab(List<TimelineEventVO> list, LabReportVO r) {
        TimelineEventVO ev = base("lab-" + r.getId(), "lab", "检验", "lab", "lab");
        fillTime(ev, formatDt(r.getReportTime()));
        ev.setTitle(nullSafe(r.getReportName(), "检验报告"));
        String summary = StringUtils.hasText(r.getSummary())
                ? r.getSummary()
                : (Boolean.TRUE.equals(r.getAbnormal()) ? "存在异常项" : "大致正常");
        ev.setSummary(clip(summary, 90));
        ev.setOperator(nullSafe(r.getSource(), "LIS"));
        ev.setDept("-");
        ev.setStatus(nullSafe(r.getStatus(), Boolean.TRUE.equals(r.getAbnormal()) ? "异常" : "正常"));
        ev.getFields().add(field("标本", nullSafe(r.getSpecimen(), "-")));
        ev.getFields().add(field("类型", nullSafe(r.getReportType(), nullSafe(r.getSource(), "-"))));
        ev.getFields().add(field("摘要", nullSafe(r.getSummary(), "-")));
        if (r.getItems() != null) {
            for (LabItemVO it : r.getItems()) {
                String val = nullSafe(it.getResultValue(), "-");
                String unit = nullSafe(it.getUnit(), "");
                String fl = isLabFlagAbn(it.getFlag()) ? (" " + flagLabel(it.getFlag())) : "";
                ev.getFields().add(field(nullSafe(it.getItemName(), "指标"), val + unit + fl));
            }
        }
        list.add(ev);
    }

    private TimelineEventVO base(String id, String type, String typeLabel, String tone, String tab) {
        TimelineEventVO ev = new TimelineEventVO();
        ev.setId(id);
        ev.setType(type);
        ev.setTypeLabel(typeLabel);
        ev.setTone(tone);
        ev.setTab(tab);
        return ev;
    }

    private void fillTime(TimelineEventVO ev, String time) {
        ev.setTime(time);
        if (time != null && time.length() >= 10) {
            ev.setDate(time.substring(0, 10));
        } else {
            ev.setDate("-");
        }
    }

    private TimelineFieldVO field(String label, String value) {
        return new TimelineFieldVO(label, value);
    }

    private String formatDt(LocalDateTime t) {
        if (t == null) {
            return "";
        }
        return t.format(DT);
    }

    private String statusLabel(String status) {
        if (!StringUtils.hasText(status)) {
            return "";
        }
        if ("submitted".equals(status)) return "已提交";
        if ("active".equals(status)) return "执行中";
        if ("history".equals(status)) return "历史";
        if ("stopped".equals(status)) return "已停止";
        if ("void".equals(status)) return "已作废";
        if ("signed".equals(status)) return "已签名";
        if ("draft".equals(status)) return "草稿";
        return status;
    }

    private String riskLabel(String risk) {
        if ("high".equals(risk)) return "高";
        if ("mid".equals(risk)) return "中";
        if ("low".equals(risk)) return "低";
        return "-";
    }

    private String orderTypeLabel(String type) {
        if ("en".equals(type) || "enteral".equals(type)) return "肠内营养";
        if ("pn".equals(type) || "parenteral".equals(type)) return "肠外营养";
        if ("diet".equals(type) || "dietary".equals(type)) return "膳食";
        if ("temp".equals(type)) return "临嘱";
        if ("long".equals(type)) return "长嘱";
        return nullSafe(type, "医嘱");
    }

    private String orderItemsText(ClinicOrderVO o) {
        if (StringUtils.hasText(o.getContentSummary())) {
            return o.getContentSummary();
        }
        List<Map<String, Object>> items = o.getItems();
        if (items == null || items.isEmpty()) {
            return nullSafe(o.getUsageSummary(), "-");
        }
        StringBuilder sb = new StringBuilder();
        for (Map<String, Object> it : items) {
            if (sb.length() > 0) {
                sb.append("、");
            }
            Object name = it.get("name");
            sb.append(name != null ? String.valueOf(name) : "项目");
            Object qty = it.get("qtyText");
            if (qty == null) {
                qty = it.get("qty");
            }
            if (qty != null && StringUtils.hasText(String.valueOf(qty))) {
                sb.append(" ×").append(qty);
            }
        }
        return sb.length() > 0 ? sb.toString() : "-";
    }

    private String clip(String text, int max) {
        if (!StringUtils.hasText(text)) {
            return "-";
        }
        String t = text.replaceAll("\\s+", " ").trim();
        if (t.length() <= max) {
            return t;
        }
        return t.substring(0, max) + "…";
    }

    private String num(Object n) {
        return n != null ? String.valueOf(n) : "-";
    }

    private String nullSafe(String v) {
        return v == null ? "" : v;
    }

    private String nullSafe(String v, String def) {
        return StringUtils.hasText(v) ? v : def;
    }

    private boolean isLabFlagAbn(String flag) {
        if (!StringUtils.hasText(flag)) {
            return false;
        }
        String f = flag.trim().toUpperCase();
        return "H".equals(f) || "L".equals(f);
    }

    private String flagLabel(String flag) {
        if ("H".equalsIgnoreCase(flag)) {
            return "↑";
        }
        if ("L".equalsIgnoreCase(flag)) {
            return "↓";
        }
        return flag;
    }
}
