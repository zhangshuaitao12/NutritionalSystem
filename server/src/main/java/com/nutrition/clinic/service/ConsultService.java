package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.BizTemplateVO;
import com.nutrition.clinic.dto.ConsultRecordVO;
import com.nutrition.clinic.dto.ConsultTaskVO;
import com.nutrition.clinic.dto.SubmitConsultRequest;
import com.nutrition.clinic.entity.ClinicConsultRecord;
import com.nutrition.clinic.entity.ClinicConsultTask;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.entity.Patient;
import com.nutrition.clinic.mapper.ClinicConsultRecordMapper;
import com.nutrition.clinic.mapper.ClinicConsultTaskMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import com.nutrition.clinic.mapper.PatientMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import javax.servlet.http.HttpServletRequest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ConsultService {

    private static final DateTimeFormatter DT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter DT_MIN = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final ClinicConsultTaskMapper taskMapper;
    private final ClinicConsultRecordMapper recordMapper;
    private final EncounterMapper encounterMapper;
    private final PatientMapper patientMapper;
    private final ObjectMapper objectMapper;

    public ConsultService(ClinicConsultTaskMapper taskMapper,
                          ClinicConsultRecordMapper recordMapper,
                          EncounterMapper encounterMapper,
                          PatientMapper patientMapper,
                          ObjectMapper objectMapper) {
        this.taskMapper = taskMapper;
        this.recordMapper = recordMapper;
        this.encounterMapper = encounterMapper;
        this.patientMapper = patientMapper;
        this.objectMapper = objectMapper;
    }

    public Map<String, Object> listTasks(String status, String reqFrom, String reqTo, String invitedDept,
                                        String bed, String tag, String name, String reqDept, Boolean onlyStar) {
        LambdaQueryWrapper<ClinicConsultTask> q = new LambdaQueryWrapper<ClinicConsultTask>()
                .orderByDesc(ClinicConsultTask::getReqDate)
                .orderByAsc(ClinicConsultTask::getId);

        String st = StringUtils.hasText(status) ? status : "pending";
        if (!"all".equals(st)) {
            q.eq(ClinicConsultTask::getStatus, st);
        }
        if (StringUtils.hasText(invitedDept)) {
            q.eq(ClinicConsultTask::getInvitedDept, invitedDept.trim());
        }
        if (StringUtils.hasText(reqDept)) {
            q.eq(ClinicConsultTask::getReqDept, reqDept.trim());
        }
        if (Boolean.TRUE.equals(onlyStar)) {
            q.eq(ClinicConsultTask::getStarred, true);
        }
        if (StringUtils.hasText(reqFrom)) {
            q.ge(ClinicConsultTask::getReqDate, LocalDate.parse(reqFrom.trim()).atStartOfDay());
        }
        if (StringUtils.hasText(reqTo)) {
            q.le(ClinicConsultTask::getReqDate, LocalDate.parse(reqTo.trim()).atTime(23, 59, 59));
        }

        List<ClinicConsultTask> rows = taskMapper.selectList(q);
        List<ConsultTaskVO> list = enrichTasks(rows);

        if (StringUtils.hasText(bed)) {
            final String b = bed.trim();
            list = list.stream().filter(x -> x.getBedNo() != null && x.getBedNo().contains(b))
                    .collect(Collectors.toList());
        }
        if (StringUtils.hasText(tag)) {
            final String t = tag.trim();
            list = list.stream().filter(x -> x.getHospitalTag() != null && x.getHospitalTag().contains(t))
                    .collect(Collectors.toList());
        }
        if (StringUtils.hasText(name)) {
            final String n = name.trim();
            list = list.stream().filter(x -> x.getPatientName() != null && x.getPatientName().contains(n))
                    .collect(Collectors.toList());
        }

        Map<String, Object> result = new LinkedHashMap<String, Object>();
        result.put("list", list);
        result.put("stats", stats());
        return result;
    }

    public Map<String, Integer> stats() {
        long pending = taskMapper.selectCount(new LambdaQueryWrapper<ClinicConsultTask>()
                .eq(ClinicConsultTask::getStatus, "pending"));
        long done = taskMapper.selectCount(new LambdaQueryWrapper<ClinicConsultTask>()
                .eq(ClinicConsultTask::getStatus, "done"));
        long voided = taskMapper.selectCount(new LambdaQueryWrapper<ClinicConsultTask>()
                .eq(ClinicConsultTask::getStatus, "void"));
        Map<String, Integer> m = new LinkedHashMap<String, Integer>();
        m.put("pending", (int) pending);
        m.put("done", (int) done);
        m.put("void", (int) voided);
        m.put("all", (int) (pending + done + voided));
        return m;
    }

    @Transactional
    public ConsultTaskVO toggleStar(String id) {
        ClinicConsultTask row = requireTask(id);
        row.setStarred(!Boolean.TRUE.equals(row.getStarred()));
        taskMapper.updateById(row);
        return enrichTasks(Collections.singletonList(row)).get(0);
    }

    @Transactional
    public void voidTask(String id) {
        ClinicConsultTask row = requireTask(id);
        if ("done".equals(row.getStatus())) {
            throw new BusinessException(400, "已会诊任务不可作废");
        }
        row.setStatus("void");
        taskMapper.updateById(row);
        refreshEncounterConsultSummary(row.getEncounterId());
    }

    /** 演示：同步院方会诊单（无真实 HIS，返回当前待会诊统计） */
    public Map<String, Object> syncFromHis() {
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("synced", true);
        m.put("message", "已同步院方会诊单（演示）");
        m.put("stats", stats());
        return m;
    }

    /** 会诊患者移入专病：给就诊记录追加「专病」标签 */
    @Transactional
    public Map<String, Object> moveToDisease(List<String> taskIds) {
        if (taskIds == null || taskIds.isEmpty()) {
            throw new BusinessException(400, "请选择会诊任务");
        }
        int updated = 0;
        Set<String> seen = new LinkedHashSet<String>();
        for (String id : taskIds) {
            if (!StringUtils.hasText(id)) continue;
            ClinicConsultTask task = taskMapper.selectById(id.trim());
            if (task == null || !StringUtils.hasText(task.getEncounterId())) continue;
            if (!seen.add(task.getEncounterId())) continue;
            Encounter e = encounterMapper.selectById(task.getEncounterId());
            if (e == null) continue;
            List<String> tags = parseEncounterTags(e.getTagsJson());
            if (!tags.contains("专病")) {
                tags.add("专病");
                e.setTagsJson(writeEncounterTags(tags));
                encounterMapper.updateById(e);
                updated++;
            }
        }
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("updated", updated);
        m.put("message", "已移入专病 " + updated + " 人");
        return m;
    }

    private List<String> parseEncounterTags(String json) {
        if (!StringUtils.hasText(json)) return new ArrayList<String>();
        try {
            List<String> list = objectMapper.readValue(json, new TypeReference<List<String>>() {});
            return list == null ? new ArrayList<String>() : new ArrayList<String>(list);
        } catch (Exception ex) {
            return new ArrayList<String>();
        }
    }

    private String writeEncounterTags(List<String> tags) {
        try {
            return objectMapper.writeValueAsString(tags == null ? Collections.emptyList() : tags);
        } catch (Exception ex) {
            return "[]";
        }
    }

    public List<ConsultRecordVO> listRecords(String encounterId) {
        requireEncounter(encounterId);
        List<ClinicConsultRecord> rows = recordMapper.selectList(new LambdaQueryWrapper<ClinicConsultRecord>()
                .eq(ClinicConsultRecord::getEncounterId, encounterId)
                .ne(ClinicConsultRecord::getStatus, "void")
                .orderByDesc(ClinicConsultRecord::getConsultTime));
        List<ConsultRecordVO> list = new ArrayList<ConsultRecordVO>();
        for (ClinicConsultRecord row : rows) {
            list.add(toRecordVo(row));
        }
        return list;
    }

    public ConsultRecordVO getRecord(String id) {
        ClinicConsultRecord row = recordMapper.selectById(id);
        if (row == null || "void".equals(row.getStatus())) {
            throw new BusinessException(404, "会诊记录不存在");
        }
        return toRecordVo(row);
    }

    @Transactional
    public ConsultRecordVO submitRecord(String encounterId, SubmitConsultRequest req, HttpServletRequest request) {
        Encounter e = requireEncounter(encounterId);
        boolean draft = Boolean.TRUE.equals(req.getDraft());
        String content = req.getContent() == null ? "" : req.getContent().trim();
        if (!draft && !StringUtils.hasText(stripHtml(content))) {
            throw new BusinessException(400, "会诊意见不能为空");
        }

        ClinicConsultRecord row = findRecordForTask(encounterId, req.getTaskId());
        boolean isNew = row == null;
        if (row != null && "submitted".equals(row.getStatus()) && !draft) {
            throw new BusinessException(400, "该申请单已提交会诊意见");
        }
        if (row == null) {
            row = new ClinicConsultRecord();
            row.setId(UUID.randomUUID().toString().replace("-", ""));
            row.setEncounterId(e.getId());
            row.setPatientId(e.getPatientId());
            row.setCreatedAt(LocalDateTime.now());
        }
        row.setTaskId(StringUtils.hasText(req.getTaskId()) ? req.getTaskId() : row.getTaskId());
        row.setConsultTime(parseDateTime(req.getConsultTime()));
        row.setContent(content);
        row.setSigned(!draft && Boolean.TRUE.equals(req.getSigned()));
        row.setStatus(draft ? "draft" : "submitted");
        row.setSynced(draft ? false : Boolean.TRUE.equals(req.getSynced()));
        row.setOperatorId((String) request.getAttribute(AuthInterceptor.ATTR_USER_ID));
        row.setOperatorName((String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME));
        row.setDeptName("营养科");
        row.setSource("本系统");
        if (isNew) {
            recordMapper.insert(row);
        } else {
            recordMapper.updateById(row);
        }

        if (!draft && StringUtils.hasText(req.getTaskId())) {
            ClinicConsultTask task = taskMapper.selectById(req.getTaskId());
            if (task != null && "pending".equals(task.getStatus())) {
                task.setStatus("done");
                taskMapper.updateById(task);
            }
        }
        if (!draft) {
            refreshEncounterConsultSummary(e.getId());
        }
        return toRecordVo(row);
    }

    @Transactional
    public void deleteDraftRecord(String id) {
        ClinicConsultRecord row = recordMapper.selectById(id);
        if (row == null || "void".equals(row.getStatus())) {
            throw new BusinessException(404, "会诊记录不存在");
        }
        if (!"draft".equals(row.getStatus())) {
            throw new BusinessException(400, "仅草稿可删除");
        }
        recordMapper.deleteById(id);
    }

    private ClinicConsultRecord findRecordForTask(String encounterId, String taskId) {
        if (!StringUtils.hasText(taskId)) {
            return null;
        }
        return recordMapper.selectOne(new LambdaQueryWrapper<ClinicConsultRecord>()
                .eq(ClinicConsultRecord::getEncounterId, encounterId)
                .eq(ClinicConsultRecord::getTaskId, taskId.trim())
                .ne(ClinicConsultRecord::getStatus, "void")
                .orderByDesc(ClinicConsultRecord::getCreatedAt)
                .last("LIMIT 1"));
    }

    private static String stripHtml(String html) {
        if (!StringUtils.hasText(html)) {
            return "";
        }
        return html.replaceAll("<[^>]+>", " ")
                .replace("&nbsp;", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }

    @Transactional
    public ConsultRecordVO signRecord(String id) {
        ClinicConsultRecord row = recordMapper.selectById(id);
        if (row == null || "void".equals(row.getStatus())) {
            throw new BusinessException(404, "会诊记录不存在");
        }
        row.setSigned(true);
        if ("draft".equals(row.getStatus())) {
            row.setStatus("submitted");
            if (StringUtils.hasText(row.getTaskId())) {
                ClinicConsultTask task = taskMapper.selectById(row.getTaskId());
                if (task != null && "pending".equals(task.getStatus())) {
                    task.setStatus("done");
                    taskMapper.updateById(task);
                }
            }
            refreshEncounterConsultSummary(row.getEncounterId());
        }
        recordMapper.updateById(row);
        return toRecordVo(row);
    }

    @Transactional
    public void voidRecord(String id) {
        ClinicConsultRecord row = recordMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "会诊记录不存在");
        }
        row.setStatus("void");
        recordMapper.updateById(row);
        refreshEncounterConsultSummary(row.getEncounterId());
    }

    public List<BizTemplateVO> templates() {
        List<BizTemplateVO> list = new ArrayList<BizTemplateVO>();
        list.add(new BizTemplateVO("ct1", "public", "营养风险", "营养风险会诊意见", "筛查阳性常规会诊回复",
                "【会诊意见】\n患者存在营养风险，建议营养科介入评估。\n1. 完善营养评估与实验室指标；\n2. 评估肠内营养指征，必要时启动营养支持；\n3. 监测体重、白蛋白及摄入量，3 日内复评。"));
        list.add(new BizTemplateVO("ct2", "public", "肠内营养", "肠内营养启动建议", "建议启动 EN 的会诊模板",
                "【会诊意见】\n结合病史与筛评结果，建议启动肠内营养支持：\n1. 首选口服营养补充（ONS），不足部分经管饲补充；\n2. 能量与蛋白按现行营养设定目标执行，耐受良好后逐步加量；\n3. 观察腹胀、腹泻、胃储留等并发症，及时调整输注速度。"));
        list.add(new BizTemplateVO("ct3", "public", "肿瘤营养", "肿瘤患者营养会诊", "肿瘤科常见会诊回复",
                "【会诊意见】\n肿瘤患者营养状况欠佳，建议：\n1. 完成 PG-SGA / GLIM 评估并明确营养不良程度；\n2. 优先口服营养补充，必要时联合肠内营养；\n3. 与主诊沟通治疗期营养目标，关注恶液质风险。"));
        list.add(new BizTemplateVO("ct4", "personal", "个人常用", "我的风险会诊简记", "个人快速回复模板",
                "【会诊意见】\n营养风险阳性，建议营养干预。已阅筛评与检验，拟完善评估并制定营养方案。请临床配合监测摄入与体重。"));
        return list;
    }

    public ConsultTaskVO pendingTaskForEncounter(String encounterId) {
        ClinicConsultTask row = taskMapper.selectOne(new LambdaQueryWrapper<ClinicConsultTask>()
                .eq(ClinicConsultTask::getEncounterId, encounterId)
                .eq(ClinicConsultTask::getStatus, "pending")
                .orderByDesc(ClinicConsultTask::getReqDate)
                .last("LIMIT 1"));
        if (row == null) {
            return null;
        }
        return enrichTasks(Collections.singletonList(row)).get(0);
    }

    public List<ConsultTaskVO> listTasksForEncounter(String encounterId) {
        requireEncounter(encounterId);
        List<ClinicConsultTask> rows = taskMapper.selectList(new LambdaQueryWrapper<ClinicConsultTask>()
                .eq(ClinicConsultTask::getEncounterId, encounterId)
                .orderByDesc(ClinicConsultTask::getReqDate)
                .orderByAsc(ClinicConsultTask::getId));
        return enrichTasks(rows);
    }

    public Map<String, Object> syncFromHisForEncounter(String encounterId) {
        requireEncounter(encounterId);
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("synced", true);
        m.put("message", "已同步院方会诊申请单（演示）");
        m.put("count", listTasksForEncounter(encounterId).size());
        return m;
    }

    private void refreshEncounterConsultSummary(String encounterId) {
        Encounter e = encounterMapper.selectById(encounterId);
        if (e == null) {
            return;
        }
        long pending = taskMapper.selectCount(new LambdaQueryWrapper<ClinicConsultTask>()
                .eq(ClinicConsultTask::getEncounterId, encounterId)
                .eq(ClinicConsultTask::getStatus, "pending"));
        if (pending > 0) {
            e.setConsultSummary(pending > 1 ? "会诊中" : "待会诊");
        } else {
            long done = recordMapper.selectCount(new LambdaQueryWrapper<ClinicConsultRecord>()
                    .eq(ClinicConsultRecord::getEncounterId, encounterId)
                    .eq(ClinicConsultRecord::getStatus, "submitted"));
            e.setConsultSummary(done > 0 ? "已会诊" : "-");
        }
        encounterMapper.updateById(e);
    }

    private List<ConsultTaskVO> enrichTasks(List<ClinicConsultTask> rows) {
        if (rows.isEmpty()) {
            return Collections.emptyList();
        }
        List<String> encounterIds = rows.stream().map(ClinicConsultTask::getEncounterId).distinct().collect(Collectors.toList());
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
        List<ConsultTaskVO> list = new ArrayList<ConsultTaskVO>();
        for (ClinicConsultTask row : rows) {
            ConsultTaskVO vo = new ConsultTaskVO();
            vo.setId(row.getId());
            vo.setEncounterId(row.getEncounterId());
            vo.setPatientId(row.getPatientId());
            vo.setHisApplyId(row.getHisApplyId());
            vo.setReqDate(row.getReqDate());
            vo.setStatus(row.getStatus());
            vo.setConsultType(row.getConsultType());
            vo.setInvitedDept(row.getInvitedDept());
            vo.setReqDept(row.getReqDept());
            vo.setReqDoctor(row.getReqDoctor());
            vo.setPurpose(row.getPurpose());
            vo.setHospitalTag(row.getHospitalTag());
            vo.setAssessSummary(row.getAssessSummary());
            vo.setStarred(row.getStarred());
            Encounter e = emap.get(row.getEncounterId());
            if (e != null) {
                vo.setHospNo(e.getHospNo());
                vo.setBedNo(e.getBedNo());
                vo.setDeptName(e.getDeptName());
                vo.setWardName(e.getWardName());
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

    private ConsultRecordVO toRecordVo(ClinicConsultRecord row) {
        ConsultRecordVO vo = new ConsultRecordVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setPatientId(row.getPatientId());
        vo.setTaskId(row.getTaskId());
        vo.setConsultTime(row.getConsultTime());
        vo.setContent(row.getContent());
        vo.setSigned(row.getSigned());
        vo.setStatus(row.getStatus());
        vo.setSynced(row.getSynced());
        vo.setOperatorName(row.getOperatorName());
        vo.setDeptName(row.getDeptName());
        vo.setSource(row.getSource());
        return vo;
    }

    private ClinicConsultTask requireTask(String id) {
        ClinicConsultTask row = taskMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "会诊任务不存在");
        }
        return row;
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
}
