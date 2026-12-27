package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.BizTemplateVO;
import com.nutrition.clinic.dto.CreateRoundTaskRequest;
import com.nutrition.clinic.dto.RoundPlanVO;
import com.nutrition.clinic.dto.RoundRecordVO;
import com.nutrition.clinic.dto.RoundTaskVO;
import com.nutrition.clinic.dto.SaveRoundPlanRequest;
import com.nutrition.clinic.dto.SubmitRoundRequest;
import com.nutrition.clinic.entity.ClinicRoundPlan;
import com.nutrition.clinic.entity.ClinicRoundRecord;
import com.nutrition.clinic.entity.ClinicRoundTask;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.entity.Patient;
import com.nutrition.clinic.mapper.ClinicRoundPlanMapper;
import com.nutrition.clinic.mapper.ClinicRoundRecordMapper;
import com.nutrition.clinic.mapper.ClinicRoundTaskMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import com.nutrition.clinic.mapper.PatientMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import javax.servlet.http.HttpServletRequest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class RoundService {

    private static final ZoneId CLINIC_ZONE = ZoneId.of("Asia/Shanghai");
    private static final DateTimeFormatter DT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter DT_MIN = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private static LocalDate clinicToday() {
        return LocalDate.now(CLINIC_ZONE);
    }

    private final ClinicRoundTaskMapper taskMapper;
    private final ClinicRoundRecordMapper recordMapper;
    private final ClinicRoundPlanMapper planMapper;
    private final EncounterMapper encounterMapper;
    private final PatientMapper patientMapper;
    private final ObjectMapper objectMapper;

    public RoundService(ClinicRoundTaskMapper taskMapper,
                        ClinicRoundRecordMapper recordMapper,
                        ClinicRoundPlanMapper planMapper,
                        EncounterMapper encounterMapper,
                        PatientMapper patientMapper,
                        ObjectMapper objectMapper) {
        this.taskMapper = taskMapper;
        this.recordMapper = recordMapper;
        this.planMapper = planMapper;
        this.encounterMapper = encounterMapper;
        this.patientMapper = patientMapper;
        this.objectMapper = objectMapper;
    }

    public Map<String, Object> listTasks(String range, String hospNo, String name, String deptName, String tag) {
        refreshOverdue();
        LocalDate today = clinicToday();
        LambdaQueryWrapper<ClinicRoundTask> q = new LambdaQueryWrapper<ClinicRoundTask>()
                .ne(ClinicRoundTask::getStatus, "cancelled")
                .orderByDesc(ClinicRoundTask::getTaskDate)
                .orderByAsc(ClinicRoundTask::getId);

        String r = StringUtils.hasText(range) ? range : "today";
        if ("today".equals(r)) {
            q.eq(ClinicRoundTask::getTaskDate, today)
                    .in(ClinicRoundTask::getStatus, Arrays.asList("pending", "overdue"));
        } else if ("overdue".equals(r)) {
            q.eq(ClinicRoundTask::getStatus, "overdue");
        } else if ("history".equals(r)) {
            q.and(w -> w.lt(ClinicRoundTask::getTaskDate, today)
                    .or()
                    .eq(ClinicRoundTask::getStatus, "done"));
        }

        List<ClinicRoundTask> rows = taskMapper.selectList(q);
        List<RoundTaskVO> list = enrichTasks(rows);

        if (StringUtils.hasText(hospNo)) {
            final String hn = hospNo.trim();
            list = list.stream().filter(x -> x.getHospNo() != null && x.getHospNo().contains(hn))
                    .collect(Collectors.toList());
        }
        if (StringUtils.hasText(name)) {
            final String n = name.trim();
            list = list.stream().filter(x -> x.getPatientName() != null && x.getPatientName().contains(n))
                    .collect(Collectors.toList());
        }
        if (StringUtils.hasText(deptName)) {
            final String d = deptName.trim();
            list = list.stream().filter(x -> d.equals(x.getDeptName())).collect(Collectors.toList());
        }
        if (StringUtils.hasText(tag)) {
            final String t = tag.trim();
            list = list.stream().filter(x -> x.getHospitalTag() != null && x.getHospitalTag().contains(t))
                    .collect(Collectors.toList());
        }

        Map<String, Object> result = new LinkedHashMap<String, Object>();
        result.put("list", list);
        result.put("stats", stats());
        return result;
    }

    public Map<String, Integer> stats() {
        refreshOverdue();
        LocalDate today = clinicToday();
        long todayCnt = taskMapper.selectCount(new LambdaQueryWrapper<ClinicRoundTask>()
                .eq(ClinicRoundTask::getTaskDate, today)
                .in(ClinicRoundTask::getStatus, Arrays.asList("pending", "overdue")));
        long overdueCnt = taskMapper.selectCount(new LambdaQueryWrapper<ClinicRoundTask>()
                .eq(ClinicRoundTask::getStatus, "overdue"));
        long historyCnt = taskMapper.selectCount(new LambdaQueryWrapper<ClinicRoundTask>()
                .ne(ClinicRoundTask::getStatus, "cancelled")
                .and(w -> w.lt(ClinicRoundTask::getTaskDate, today)
                        .or()
                        .eq(ClinicRoundTask::getStatus, "done")));
        Map<String, Integer> m = new LinkedHashMap<String, Integer>();
        m.put("today", (int) todayCnt);
        m.put("history", (int) historyCnt);
        m.put("overdue", (int) overdueCnt);
        return m;
    }

    @Transactional
    public RoundTaskVO createTask(CreateRoundTaskRequest req) {
        Encounter e = requireEncounter(req.getEncounterId());
        if (!"inpatient".equals(e.getStatus())) {
            throw new BusinessException(400, "仅在院患者可新增查房任务");
        }
        LocalDate taskDate = clinicToday();
        if (StringUtils.hasText(req.getTaskDate())) {
            taskDate = LocalDate.parse(req.getTaskDate().trim());
        }
        ClinicRoundTask row = new ClinicRoundTask();
        row.setId(UUID.randomUUID().toString().replace("-", ""));
        row.setEncounterId(e.getId());
        row.setPatientId(e.getPatientId());
        row.setTaskDate(taskDate);
        row.setStatus(taskDate.isBefore(clinicToday()) ? "overdue" : "pending");
        row.setSource(StringUtils.hasText(req.getSource()) ? req.getSource() : "手动新增");
        row.setHospitalTag("");
        row.setRecentRx(nullSafe(e.getTreatSummary(), "-"));
        row.setLastRoundSummary("-");
        row.setCreatedAt(LocalDateTime.now());
        taskMapper.insert(row);
        return enrichTasks(Collections.singletonList(row)).get(0);
    }

    @Transactional
    public void cancelTask(String id) {
        ClinicRoundTask row = taskMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "查房任务不存在");
        }
        if ("done".equals(row.getStatus()) || "cancelled".equals(row.getStatus())) {
            throw new BusinessException(400, "当前状态不可取消");
        }
        row.setStatus("cancelled");
        taskMapper.updateById(row);
    }

    public List<RoundRecordVO> listRecords(String encounterId) {
        requireEncounter(encounterId);
        List<ClinicRoundRecord> rows = recordMapper.selectList(new LambdaQueryWrapper<ClinicRoundRecord>()
                .eq(ClinicRoundRecord::getEncounterId, encounterId)
                .ne(ClinicRoundRecord::getStatus, "void")
                .orderByDesc(ClinicRoundRecord::getRoundTime));
        List<RoundRecordVO> list = new ArrayList<RoundRecordVO>();
        for (ClinicRoundRecord row : rows) {
            list.add(toRecordVo(row));
        }
        return list;
    }

    public RoundRecordVO getRecord(String id) {
        ClinicRoundRecord row = recordMapper.selectById(id);
        if (row == null || "void".equals(row.getStatus())) {
            throw new BusinessException(404, "查房记录不存在");
        }
        return toRecordVo(row);
    }

    @Transactional
    public RoundRecordVO submitRecord(String encounterId, SubmitRoundRequest req, HttpServletRequest request) {
        Encounter e = requireEncounter(encounterId);
        if (!StringUtils.hasText(req.getContent())) {
            throw new BusinessException(400, "查房内容不能为空");
        }
        boolean draft = Boolean.TRUE.equals(req.getDraft());
        ClinicRoundRecord row = null;
        boolean updatingDraft = false;
        if (StringUtils.hasText(req.getId())) {
            row = recordMapper.selectById(req.getId());
            if (row == null || "void".equals(row.getStatus())) {
                throw new BusinessException(404, "查房记录不存在");
            }
            if (!encounterId.equals(row.getEncounterId())) {
                throw new BusinessException(400, "就诊记录不匹配");
            }
            if (!"draft".equals(row.getStatus())) {
                throw new BusinessException(400, "仅草稿可继续编辑");
            }
            updatingDraft = true;
        } else {
            row = new ClinicRoundRecord();
            row.setId(UUID.randomUUID().toString().replace("-", ""));
            row.setEncounterId(e.getId());
            row.setPatientId(e.getPatientId());
            row.setSource("本系统");
            row.setCreatedAt(LocalDateTime.now());
            row.setDeptName("营养科");
        }
        if (StringUtils.hasText(req.getTaskId())) {
            row.setTaskId(req.getTaskId());
        }
        row.setRoundTime(parseDateTime(req.getRoundTime()));
        row.setContent(req.getContent().trim());
        row.setQuickOptionsJson(writeJson(req.getQuickOptions()));
        row.setAdverseEventsJson(writeJson(req.getAdverseEvents()));
        row.setSigned(!draft && Boolean.TRUE.equals(req.getSigned()));
        row.setStatus(draft ? "draft" : "submitted");
        row.setOperatorId((String) request.getAttribute(AuthInterceptor.ATTR_USER_ID));
        row.setOperatorName((String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME));
        if (!StringUtils.hasText(row.getDeptName())) {
            row.setDeptName("营养科");
        }
        if (updatingDraft) {
            recordMapper.updateById(row);
        } else {
            recordMapper.insert(row);
        }

        if (!draft && StringUtils.hasText(row.getTaskId())) {
            markTaskDone(row.getTaskId(), clip(req.getContent(), 80));
        } else if (!draft) {
            markTodayTasksDone(e.getId(), clip(req.getContent(), 80));
        }
        return toRecordVo(row);
    }

    @Transactional
    public RoundRecordVO signRecord(String id) {
        ClinicRoundRecord row = recordMapper.selectById(id);
        if (row == null || "void".equals(row.getStatus())) {
            throw new BusinessException(404, "查房记录不存在");
        }
        row.setSigned(true);
        if ("draft".equals(row.getStatus())) {
            row.setStatus("submitted");
            if (StringUtils.hasText(row.getTaskId())) {
                markTaskDone(row.getTaskId(), clip(row.getContent(), 80));
            }
        }
        recordMapper.updateById(row);
        return toRecordVo(row);
    }

    @Transactional
    public void voidRecord(String id) {
        ClinicRoundRecord row = recordMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "查房记录不存在");
        }
        row.setStatus("void");
        recordMapper.updateById(row);
    }

    public RoundPlanVO getPlan(String encounterId) {
        requireEncounter(encounterId);
        ClinicRoundPlan plan = planMapper.selectById(encounterId);
        return toPlanVo(plan, encounterId);
    }

    @Transactional
    public RoundPlanVO savePlan(String encounterId, SaveRoundPlanRequest req) {
        Encounter e = requireEncounter(encounterId);
        ClinicRoundPlan plan = planMapper.selectById(encounterId);
        boolean insert = plan == null;
        if (insert) {
            plan = new ClinicRoundPlan();
            plan.setEncounterId(encounterId);
            plan.setPatientId(e.getPatientId());
        }
        plan.setActive(true);
        String mode = StringUtils.hasText(req.getMode()) ? req.getMode() : "interval";
        plan.setMode(mode);
        plan.setIntervalDays("interval".equals(mode) ? (req.getIntervalDays() == null ? 1 : req.getIntervalDays()) : null);
        LocalDate next = clinicToday().plusDays(1);
        if (StringUtils.hasText(req.getNextDate())) {
            next = LocalDate.parse(req.getNextDate().trim());
        }
        plan.setNextDate(next);
        plan.setRemark(StringUtils.hasText(req.getRemark()) ? req.getRemark()
                : ("interval".equals(mode) ? ("每 " + plan.getIntervalDays() + " 天查房") : "指定下次查房"));
        plan.setUpdatedAt(LocalDateTime.now());
        if (insert) {
            planMapper.insert(plan);
        } else {
            planMapper.updateById(plan);
        }
        e.setRoundPlan(next.equals(clinicToday().plusDays(1)) ? "明日查房" : ("计划 " + next));
        encounterMapper.updateById(e);
        return toPlanVo(plan, encounterId);
    }

    @Transactional
    public RoundPlanVO stopPlan(String encounterId) {
        Encounter e = requireEncounter(encounterId);
        ClinicRoundPlan plan = planMapper.selectById(encounterId);
        if (plan != null) {
            plan.setActive(false);
            plan.setUpdatedAt(LocalDateTime.now());
            planMapper.updateById(plan);
        }
        e.setRoundPlan("-");
        encounterMapper.updateById(e);
        return toPlanVo(plan, encounterId);
    }

    public List<String> quickOptions() {
        return Arrays.asList("腹泻", "腹痛", "腹胀", "反流", "胃储留", "贫血", "吸入性肺炎", "胃出血", "水肿", "其它");
    }

    public List<BizTemplateVO> templates() {
        List<BizTemplateVO> list = new ArrayList<BizTemplateVO>();
        list.add(new BizTemplateVO("rt1", "public", "肠内耐受", "肠内耐受随访", "常规肠内营养耐受与并发症观察",
                "【查房记录】\n患者肠内营养耐受可，无腹泻、腹胀、反流。胃储留量正常。继续现行肠内方案，明日复评耐受情况。"));
        list.add(new BizTemplateVO("rt2", "public", "筛查随访", "营养风险随访", "筛查阳性患者随访模板",
                "【查房记录】\n成人营养风险筛查阳性，需营养治疗。今日查房：饮食摄入约半量，建议继续监测体重与白蛋白。"));
        list.add(new BizTemplateVO("rt3", "public", "肠外随访", "PN 常规随访", "肠外营养输注与穿刺点观察",
                "【查房记录】\n肠外营养输注顺利，穿刺点无红肿渗液。电解质与肝功待复查。继续现行 PN 方案。"));
        list.add(new BizTemplateVO("rt4", "personal", "个人常用", "我的耐受简记", "个人快速记录模板",
                "【查房记录】\n耐受可。无特殊不适。继续现行方案。"));
        return list;
    }

    private void refreshOverdue() {
        LocalDate today = clinicToday();
        List<ClinicRoundTask> pending = taskMapper.selectList(new LambdaQueryWrapper<ClinicRoundTask>()
                .eq(ClinicRoundTask::getStatus, "pending")
                .lt(ClinicRoundTask::getTaskDate, today));
        for (ClinicRoundTask t : pending) {
            t.setStatus("overdue");
            taskMapper.updateById(t);
        }
    }

    private void markTaskDone(String taskId, String summary) {
        ClinicRoundTask task = taskMapper.selectById(taskId);
        if (task == null) {
            return;
        }
        if ("done".equals(task.getStatus()) || "cancelled".equals(task.getStatus())) {
            return;
        }
        task.setStatus("done");
        task.setDoneAt(LocalDateTime.now());
        if (StringUtils.hasText(summary)) {
            task.setLastRoundSummary(summary);
        }
        taskMapper.updateById(task);
    }

    private void markTodayTasksDone(String encounterId, String summary) {
        LocalDate today = clinicToday();
        List<ClinicRoundTask> tasks = taskMapper.selectList(new LambdaQueryWrapper<ClinicRoundTask>()
                .eq(ClinicRoundTask::getEncounterId, encounterId)
                .eq(ClinicRoundTask::getTaskDate, today)
                .in(ClinicRoundTask::getStatus, Arrays.asList("pending", "overdue")));
        for (ClinicRoundTask t : tasks) {
            markTaskDone(t.getId(), summary);
        }
    }

    private List<RoundTaskVO> enrichTasks(List<ClinicRoundTask> rows) {
        if (rows.isEmpty()) {
            return Collections.emptyList();
        }
        List<String> encounterIds = rows.stream().map(ClinicRoundTask::getEncounterId).distinct().collect(Collectors.toList());
        List<Encounter> encounters = encounterMapper.selectBatchIds(encounterIds);
        Map<String, Encounter> emap = new HashMap<String, Encounter>();
        for (Encounter e : encounters) {
            emap.put(e.getId(), e);
        }
        List<String> patientIds = encounters.stream().map(Encounter::getPatientId).distinct().collect(Collectors.toList());
        Map<String, Patient> pmap = new HashMap<String, Patient>();
        if (!patientIds.isEmpty()) {
            for (Patient p : patientMapper.selectBatchIds(patientIds)) {
                pmap.put(p.getId(), p);
            }
        }
        List<RoundTaskVO> list = new ArrayList<RoundTaskVO>();
        for (ClinicRoundTask row : rows) {
            RoundTaskVO vo = new RoundTaskVO();
            vo.setId(row.getId());
            vo.setEncounterId(row.getEncounterId());
            vo.setPatientId(row.getPatientId());
            vo.setTaskDate(row.getTaskDate());
            vo.setStatus(row.getStatus());
            vo.setOverdue("overdue".equals(row.getStatus()));
            vo.setSource(row.getSource());
            vo.setHospitalTag(row.getHospitalTag());
            vo.setRecentRx(row.getRecentRx());
            vo.setLastRoundSummary(row.getLastRoundSummary());
            vo.setDoneAt(row.getDoneAt());
            Encounter e = emap.get(row.getEncounterId());
            if (e != null) {
                vo.setHospNo(e.getHospNo());
                vo.setDeptName(e.getDeptName());
                vo.setWardName(e.getWardName());
                vo.setBedNo(e.getBedNo());
                vo.setAgeYears(e.getAgeYears());
                Patient p = pmap.get(e.getPatientId());
                if (p != null) {
                    vo.setPatientName(p.getName());
                    vo.setSex(p.getSex());
                }
            }
            list.add(vo);
        }
        return list;
    }

    private RoundRecordVO toRecordVo(ClinicRoundRecord row) {
        RoundRecordVO vo = new RoundRecordVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setPatientId(row.getPatientId());
        vo.setTaskId(row.getTaskId());
        vo.setRoundTime(row.getRoundTime());
        vo.setContent(row.getContent());
        vo.setQuickOptions(readStringList(row.getQuickOptionsJson()));
        vo.setAdverseEvents(readMapList(row.getAdverseEventsJson()));
        vo.setSigned(row.getSigned());
        vo.setStatus(row.getStatus());
        vo.setOperatorName(row.getOperatorName());
        vo.setDeptName(row.getDeptName());
        vo.setSource(row.getSource());
        return vo;
    }

    private RoundPlanVO toPlanVo(ClinicRoundPlan plan, String encounterId) {
        RoundPlanVO vo = new RoundPlanVO();
        vo.setEncounterId(encounterId);
        if (plan == null || !Boolean.TRUE.equals(plan.getActive())) {
            vo.setActive(false);
            vo.setSummary("未设置查房计划");
            return vo;
        }
        vo.setActive(true);
        vo.setMode(plan.getMode());
        vo.setIntervalDays(plan.getIntervalDays());
        vo.setNextDate(plan.getNextDate());
        vo.setRemark(plan.getRemark());
        StringBuilder sb = new StringBuilder();
        if (plan.getNextDate() != null) {
            sb.append("下次 ").append(plan.getNextDate());
        }
        if (StringUtils.hasText(plan.getRemark())) {
            if (sb.length() > 0) sb.append(" · ");
            sb.append(plan.getRemark());
        }
        vo.setSummary(sb.length() > 0 ? sb.toString() : "已启用查房计划");
        return vo;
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
            if (s.length() == 16) {
                return LocalDateTime.parse(s, DT_MIN);
            }
            if (s.length() >= 19) {
                return LocalDateTime.parse(s.substring(0, 19), DT);
            }
        } catch (Exception ignored) {
        }
        return LocalDateTime.now();
    }

    private String writeJson(Object obj) {
        if (obj == null) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return null;
        }
    }

    private List<String> readStringList(String json) {
        if (!StringUtils.hasText(json)) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {
            });
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private List<Map<String, Object>> readMapList(String json) {
        if (!StringUtils.hasText(json)) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<Map<String, Object>>>() {
            });
        } catch (Exception e) {
            return Collections.emptyList();
        }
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

    private String nullSafe(String v, String def) {
        return StringUtils.hasText(v) ? v : def;
    }
}
