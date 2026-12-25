package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.nutrition.clinic.dto.ScreenReviewTaskVO;
import com.nutrition.clinic.entity.AssessmentRecord;
import com.nutrition.clinic.entity.ClinicScreenReviewTask;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.entity.Patient;
import com.nutrition.clinic.entity.ScreeningRecord;
import com.nutrition.clinic.mapper.ClinicScreenReviewTaskMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import com.nutrition.clinic.mapper.PatientMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ScreenReviewTaskService {

    private final ClinicScreenReviewTaskMapper taskMapper;
    private final EncounterMapper encounterMapper;
    private final PatientMapper patientMapper;

    public ScreenReviewTaskService(ClinicScreenReviewTaskMapper taskMapper,
                                   EncounterMapper encounterMapper,
                                   PatientMapper patientMapper) {
        this.taskMapper = taskMapper;
        this.encounterMapper = encounterMapper;
        this.patientMapper = patientMapper;
    }

    public Map<String, Object> listTasks(String range, String taskType, String hospNo, String name, String deptName) {
        LocalDate today = LocalDate.now();
        LambdaQueryWrapper<ClinicScreenReviewTask> q = new LambdaQueryWrapper<ClinicScreenReviewTask>()
                .eq(ClinicScreenReviewTask::getStatus, "pending")
                .orderByAsc(ClinicScreenReviewTask::getDueDate)
                .orderByDesc(ClinicScreenReviewTask::getCreatedAt);

        String r = StringUtils.hasText(range) ? range.trim() : "pending";
        if ("today".equals(r)) {
            q.eq(ClinicScreenReviewTask::getDueDate, today);
        } else if ("overdue".equals(r)) {
            q.lt(ClinicScreenReviewTask::getDueDate, today);
        } else if ("pending".equals(r)) {
            q.le(ClinicScreenReviewTask::getDueDate, today.plusDays(14));
        }

        if (StringUtils.hasText(taskType)) {
            q.eq(ClinicScreenReviewTask::getTaskType, taskType.trim());
        }

        List<ClinicScreenReviewTask> rows = taskMapper.selectList(q);
        List<ScreenReviewTaskVO> list = enrich(rows);

        if (StringUtils.hasText(hospNo)) {
            String h = hospNo.trim();
            list = list.stream().filter(x -> x.getHospNo() != null && x.getHospNo().contains(h))
                    .collect(Collectors.toList());
        }
        if (StringUtils.hasText(name)) {
            String n = name.trim();
            list = list.stream().filter(x -> x.getPatientName() != null && x.getPatientName().contains(n))
                    .collect(Collectors.toList());
        }
        if (StringUtils.hasText(deptName)) {
            String d = deptName.trim();
            list = list.stream().filter(x -> d.equals(x.getDeptName())).collect(Collectors.toList());
        }

        Map<String, Object> body = new HashMap<String, Object>();
        body.put("rows", list);
        body.put("stats", countStats());
        return body;
    }

    public Map<String, Integer> countStats() {
        LocalDate today = LocalDate.now();
        List<ClinicScreenReviewTask> pending = taskMapper.selectList(new LambdaQueryWrapper<ClinicScreenReviewTask>()
                .eq(ClinicScreenReviewTask::getStatus, "pending"));
        Set<String> inpatientIds = inpatientEncounterIds();
        int screen = 0;
        int assess = 0;
        int overdue = 0;
        for (ClinicScreenReviewTask t : pending) {
            if (!inpatientIds.contains(t.getEncounterId())) {
                continue;
            }
            if ("screen".equals(t.getTaskType())) {
                screen++;
            } else if ("assess".equals(t.getTaskType())) {
                assess++;
            }
            if (t.getDueDate() != null && t.getDueDate().isBefore(today)) {
                overdue++;
            }
        }
        Map<String, Integer> m = new HashMap<String, Integer>();
        m.put("screenPending", screen);
        m.put("assessPending", assess);
        m.put("overdue", overdue);
        return m;
    }

    @Transactional
    public void onScreeningSubmitted(ScreeningRecord record) {
        if (record == null) {
            return;
        }
        completePending(record.getEncounterId(), "screen");
        Encounter encounter = encounterMapper.selectById(record.getEncounterId());
        if (encounter == null || !"inpatient".equals(encounter.getStatus())) {
            return;
        }
        scheduleNextScreen(encounter, record);
        scheduleAssessIfNeeded(encounter, record);
    }

    @Transactional
    public void onAssessmentSubmitted(AssessmentRecord record) {
        if (record == null) {
            return;
        }
        completePending(record.getEncounterId(), "assess");
    }

    private void completePending(String encounterId, String taskType) {
        taskMapper.update(null, new LambdaUpdateWrapper<ClinicScreenReviewTask>()
                .eq(ClinicScreenReviewTask::getEncounterId, encounterId)
                .eq(ClinicScreenReviewTask::getTaskType, taskType)
                .eq(ClinicScreenReviewTask::getStatus, "pending")
                .set(ClinicScreenReviewTask::getStatus, "done")
                .set(ClinicScreenReviewTask::getDoneAt, LocalDateTime.now()));
    }

    private void scheduleNextScreen(Encounter encounter, ScreeningRecord record) {
        LocalDate due = LocalDate.now().plusDays(rescreenDays(record.getRisk()));
        ClinicScreenReviewTask task = new ClinicScreenReviewTask();
        task.setId(UUID.randomUUID().toString().replace("-", ""));
        task.setEncounterId(encounter.getId());
        task.setPatientId(encounter.getPatientId());
        task.setTaskType("screen");
        task.setDueDate(due);
        task.setStatus("pending");
        task.setRefScreeningId(record.getId());
        task.setLastScaleName(record.getScaleName());
        task.setLastScore(record.getScore());
        task.setLastResult(record.getResultText());
        task.setLastScreenedAt(record.getScreenedAt());
        task.setCreatedAt(LocalDateTime.now());
        taskMapper.insert(task);
    }

    private void scheduleAssessIfNeeded(Encounter encounter, ScreeningRecord record) {
        String risk = record.getRisk();
        if (!"high".equals(risk) && !"mid".equals(risk)) {
            return;
        }
        long exists = taskMapper.selectCount(new LambdaQueryWrapper<ClinicScreenReviewTask>()
                .eq(ClinicScreenReviewTask::getEncounterId, encounter.getId())
                .eq(ClinicScreenReviewTask::getTaskType, "assess")
                .eq(ClinicScreenReviewTask::getStatus, "pending"));
        if (exists > 0) {
            return;
        }
        ClinicScreenReviewTask task = new ClinicScreenReviewTask();
        task.setId(UUID.randomUUID().toString().replace("-", ""));
        task.setEncounterId(encounter.getId());
        task.setPatientId(encounter.getPatientId());
        task.setTaskType("assess");
        task.setDueDate(LocalDate.now());
        task.setStatus("pending");
        task.setRefScreeningId(record.getId());
        task.setLastScaleName(record.getScaleName());
        task.setLastScore(record.getScore());
        task.setLastResult(record.getResultText());
        task.setLastScreenedAt(record.getScreenedAt());
        task.setCreatedAt(LocalDateTime.now());
        taskMapper.insert(task);
    }

    private int rescreenDays(String risk) {
        if ("high".equals(risk)) {
            return 1;
        }
        if ("mid".equals(risk)) {
            return 3;
        }
        return 7;
    }

    private Set<String> inpatientEncounterIds() {
        List<Encounter> rows = encounterMapper.selectList(new LambdaQueryWrapper<Encounter>()
                .eq(Encounter::getStatus, "inpatient")
                .select(Encounter::getId));
        Set<String> ids = new HashSet<String>();
        for (Encounter e : rows) {
            ids.add(e.getId());
        }
        return ids;
    }

    private List<ScreenReviewTaskVO> enrich(List<ClinicScreenReviewTask> rows) {
        if (rows.isEmpty()) {
            return new ArrayList<ScreenReviewTaskVO>();
        }
        Set<String> encounterIds = new HashSet<String>();
        Set<String> patientIds = new HashSet<String>();
        for (ClinicScreenReviewTask row : rows) {
            encounterIds.add(row.getEncounterId());
            patientIds.add(row.getPatientId());
        }
        Map<String, Encounter> emap = new HashMap<String, Encounter>();
        for (Encounter e : encounterMapper.selectBatchIds(encounterIds)) {
            emap.put(e.getId(), e);
        }
        Map<String, Patient> pmap = new HashMap<String, Patient>();
        for (Patient p : patientMapper.selectBatchIds(patientIds)) {
            pmap.put(p.getId(), p);
        }
        LocalDate today = LocalDate.now();
        List<ScreenReviewTaskVO> list = new ArrayList<ScreenReviewTaskVO>();
        for (ClinicScreenReviewTask row : rows) {
            Encounter e = emap.get(row.getEncounterId());
            if (e == null || !"inpatient".equals(e.getStatus())) {
                continue;
            }
            ScreenReviewTaskVO vo = new ScreenReviewTaskVO();
            vo.setId(row.getId());
            vo.setEncounterId(row.getEncounterId());
            vo.setTaskType(row.getTaskType());
            vo.setTaskTypeLabel("screen".equals(row.getTaskType()) ? "复筛" : "复评");
            vo.setDueDate(row.getDueDate());
            vo.setStatus(row.getStatus());
            boolean overdue = row.getDueDate() != null && row.getDueDate().isBefore(today);
            vo.setOverdue(overdue);
            vo.setTaskStatus(overdue ? "已逾期" : "待处理");
            vo.setLastScaleName(row.getLastScaleName());
            vo.setLastScore(row.getLastScore());
            vo.setLastResult(row.getLastResult());
            vo.setLastScreenedAt(row.getLastScreenedAt());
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
            list.add(vo);
        }
        return list;
    }
}