package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.EncounterVisitVO;
import com.nutrition.clinic.dto.EncounterVO;
import com.nutrition.clinic.dto.ReadmitEncounterRequest;
import com.nutrition.clinic.dto.UpdateEncounterProfileRequest;
import com.nutrition.clinic.entity.ClinicReadmitLog;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.entity.Patient;
import com.nutrition.clinic.mapper.ClinicReadmitLogMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import com.nutrition.clinic.mapper.PatientMapper;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class EncounterService {

    private static final ZoneId CLINIC_ZONE = ZoneId.of("Asia/Shanghai");

    private final EncounterMapper encounterMapper;
    private final PatientMapper patientMapper;
    private final ClinicReadmitLogMapper readmitLogMapper;
    private final ObjectMapper objectMapper;

    public EncounterService(EncounterMapper encounterMapper, PatientMapper patientMapper,
                            ClinicReadmitLogMapper readmitLogMapper, ObjectMapper objectMapper) {
        this.encounterMapper = encounterMapper;
        this.patientMapper = patientMapper;
        this.readmitLogMapper = readmitLogMapper;
        this.objectMapper = objectMapper;
    }

    public Map<String, Object> listInpatients(String keyword, String hospNo, String deptName,
                                             String wardName, String tag, String risk, String treat,
                                             String admitFrom, String admitTo,
                                             Boolean onlyStar, Boolean onlyRound) {
        LambdaQueryWrapper<Encounter> q = new LambdaQueryWrapper<Encounter>()
                .eq(Encounter::getStatus, "inpatient")
                .orderByDesc(Encounter::getAdmitDate)
                .orderByAsc(Encounter::getBedNo);

        if (StringUtils.hasText(hospNo)) {
            q.like(Encounter::getHospNo, hospNo.trim());
        }
        if (StringUtils.hasText(deptName)) {
            q.eq(Encounter::getDeptName, deptName.trim());
        }
        if (StringUtils.hasText(wardName)) {
            q.eq(Encounter::getWardName, wardName.trim());
        }
        // 风险快捷统计与列表筛选解耦：先按其他条件取全集，统计后再按 risk 裁列表
        if (Boolean.TRUE.equals(onlyStar)) {
            q.eq(Encounter::getStarred, true);
        }
        LocalDate from = parseDate(admitFrom);
        LocalDate to = parseDate(admitTo);
        if (from != null) {
            q.ge(Encounter::getAdmitDate, from);
        }
        if (to != null) {
            q.le(Encounter::getAdmitDate, to);
        }

        List<Encounter> encounters = encounterMapper.selectList(q);
        Map<String, Patient> patientMap = loadPatients(encounters);

        final String kw = StringUtils.hasText(keyword) ? keyword.trim() : null;
        final String tagFilter = StringUtils.hasText(tag) ? tag.trim() : null;
        final String treatFilter = StringUtils.hasText(treat) ? treat.trim() : null;
        final boolean roundOnly = Boolean.TRUE.equals(onlyRound);
        final String riskFilter = StringUtils.hasText(risk) ? risk.trim() : null;

        encounters = encounters.stream().filter(e -> {
            if (kw != null) {
                Patient p = patientMap.get(e.getPatientId());
                boolean nameHit = p != null && p.getName() != null && p.getName().contains(kw);
                boolean hospHit = e.getHospNo() != null && e.getHospNo().contains(kw);
                if (!nameHit && !hospHit) return false;
            }
            if (tagFilter != null) {
                List<String> tags = parseTags(e.getTagsJson());
                if (!tags.contains(tagFilter)) return false;
            }
            if (treatFilter != null) {
                String summary = e.getTreatSummary() == null ? "" : e.getTreatSummary();
                if ("未开".equals(treatFilter)) {
                    if (!summary.contains("未开")) return false;
                } else if (!summary.contains(treatFilter)) {
                    return false;
                }
            }
            if (roundOnly && !hasRoundPlan(e.getRoundPlan())) {
                return false;
            }
            return true;
        }).collect(Collectors.toList());

        int high = 0, mid = 0, low = 0, roundCount = 0;
        for (Encounter e : encounters) {
            if ("high".equals(e.getRisk())) {
                high++;
            } else if ("mid".equals(e.getRisk())) {
                mid++;
            } else {
                low++;
            }
            if (hasRoundPlan(e.getRoundPlan())) {
                roundCount++;
            }
        }

        List<EncounterVO> list = new ArrayList<EncounterVO>();
        for (Encounter e : encounters) {
            if (riskFilter != null && !riskFilter.equals(e.getRisk())) {
                continue;
            }
            list.add(toVo(e, patientMap.get(e.getPatientId())));
        }

        Map<String, Object> stats = new HashMap<String, Object>();
        stats.put("total", encounters.size());
        stats.put("high", high);
        stats.put("mid", mid);
        stats.put("low", low);
        stats.put("round", roundCount);

        Map<String, Object> result = new HashMap<String, Object>();
        result.put("list", list);
        result.put("stats", stats);
        return result;
    }

    public Map<String, Object> listDischarged(String keyword, String hospNo, String deptName,
                                              String wardName, String tag, String risk,
                                              String admitFrom, String admitTo,
                                              String dischargeFrom, String dischargeTo) {
        LambdaQueryWrapper<Encounter> q = new LambdaQueryWrapper<Encounter>()
                .eq(Encounter::getStatus, "discharged")
                .orderByDesc(Encounter::getDischargeDate)
                .orderByDesc(Encounter::getAdmitDate);

        if (StringUtils.hasText(hospNo)) {
            q.like(Encounter::getHospNo, hospNo.trim());
        }
        if (StringUtils.hasText(deptName)) {
            q.eq(Encounter::getDeptName, deptName.trim());
        }
        if (StringUtils.hasText(wardName)) {
            q.eq(Encounter::getWardName, wardName.trim());
        }
        LocalDate aFrom = parseDate(admitFrom);
        LocalDate aTo = parseDate(admitTo);
        if (aFrom != null) q.ge(Encounter::getAdmitDate, aFrom);
        if (aTo != null) q.le(Encounter::getAdmitDate, aTo);
        LocalDate dFrom = parseDate(dischargeFrom);
        LocalDate dTo = parseDate(dischargeTo);
        if (dFrom != null) q.ge(Encounter::getDischargeDate, dFrom);
        if (dTo != null) q.le(Encounter::getDischargeDate, dTo);

        List<Encounter> encounters = encounterMapper.selectList(q);
        Map<String, Patient> patientMap = loadPatients(encounters);

        final String kw = StringUtils.hasText(keyword) ? keyword.trim() : null;
        final String tagFilter = StringUtils.hasText(tag) ? tag.trim() : null;
        final String riskFilter = StringUtils.hasText(risk) ? risk.trim() : null;
        encounters = encounters.stream().filter(e -> {
            if (kw != null) {
                Patient p = patientMap.get(e.getPatientId());
                boolean nameHit = p != null && p.getName() != null && p.getName().contains(kw);
                boolean hospHit = e.getHospNo() != null && e.getHospNo().contains(kw);
                if (!nameHit && !hospHit) return false;
            }
            if (tagFilter != null) {
                List<String> tags = parseTags(e.getTagsJson());
                if (!tags.contains(tagFilter)) return false;
            }
            return true;
        }).collect(Collectors.toList());

        int high = 0, mid = 0, low = 0;
        for (Encounter e : encounters) {
            if ("high".equals(e.getRisk())) high++;
            else if ("mid".equals(e.getRisk())) mid++;
            else low++;
        }

        List<EncounterVO> list = new ArrayList<EncounterVO>();
        for (Encounter e : encounters) {
            if (riskFilter != null && !riskFilter.equals(e.getRisk())) {
                continue;
            }
            list.add(toVo(e, patientMap.get(e.getPatientId())));
        }

        Map<String, Object> stats = new HashMap<String, Object>();
        stats.put("total", encounters.size());
        stats.put("high", high);
        stats.put("mid", mid);
        stats.put("low", low);

        Map<String, Object> result = new HashMap<String, Object>();
        result.put("list", list);
        result.put("stats", stats);
        return result;
    }

    /**
     * 工作组患者：在院列表基础上按科室/病区范围过滤。
     * scope.wardName 为空表示整科室。
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> listInpatientsInScopes(
            List<com.nutrition.clinic.dto.WorkGroupScopeVO> scopes,
            String keyword, String hospNo, String deptName,
            String wardName, String tag, String risk, String treat,
            String admitFrom, String admitTo,
            Boolean onlyStar, Boolean onlyRound) {
        // 不含 risk，先算工作组范围内的风险分布；列表再按 risk 裁剪
        Map<String, Object> all = listInpatients(
                keyword, hospNo, deptName, wardName, tag, null, treat,
                admitFrom, admitTo, onlyStar, onlyRound);
        if (scopes == null || scopes.isEmpty()) {
            Map<String, Object> emptyStats = new HashMap<String, Object>();
            emptyStats.put("total", 0);
            emptyStats.put("high", 0);
            emptyStats.put("mid", 0);
            emptyStats.put("low", 0);
            emptyStats.put("round", 0);
            Map<String, Object> empty = new HashMap<String, Object>();
            empty.put("list", Collections.emptyList());
            empty.put("stats", emptyStats);
            return empty;
        }
        List<EncounterVO> source = (List<EncounterVO>) all.get("list");
        final String riskFilter = StringUtils.hasText(risk) ? risk.trim() : null;
        List<EncounterVO> scoped = new ArrayList<EncounterVO>();
        int high = 0, mid = 0, low = 0, roundCount = 0;
        for (EncounterVO vo : source) {
            if (!matchScope(vo.getDeptName(), vo.getWardName(), scopes)) continue;
            scoped.add(vo);
            if ("high".equals(vo.getRisk())) high++;
            else if ("mid".equals(vo.getRisk())) mid++;
            else low++;
            if (hasRoundPlan(vo.getRoundPlan())) roundCount++;
        }
        List<EncounterVO> filtered = new ArrayList<EncounterVO>();
        for (EncounterVO vo : scoped) {
            if (riskFilter != null && !riskFilter.equals(vo.getRisk())) continue;
            filtered.add(vo);
        }
        Map<String, Object> stats = new HashMap<String, Object>();
        stats.put("total", scoped.size());
        stats.put("high", high);
        stats.put("mid", mid);
        stats.put("low", low);
        stats.put("round", roundCount);
        Map<String, Object> result = new HashMap<String, Object>();
        result.put("list", filtered);
        result.put("stats", stats);
        return result;
    }

    private boolean matchScope(String deptName, String wardName,
                               List<com.nutrition.clinic.dto.WorkGroupScopeVO> scopes) {
        if (!StringUtils.hasText(deptName)) return false;
        for (com.nutrition.clinic.dto.WorkGroupScopeVO s : scopes) {
            if (s == null || !StringUtils.hasText(s.getDeptName())) continue;
            if (!deptName.equals(s.getDeptName().trim())) continue;
            if (!StringUtils.hasText(s.getWardName())) return true;
            if (wardName != null && wardName.equals(s.getWardName().trim())) return true;
        }
        return false;
    }

    public EncounterVO getById(String id) {
        Encounter e = encounterMapper.selectById(id);
        if (e == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        Patient p = patientMapper.selectById(e.getPatientId());
        return toVo(e, p);
    }

    /** 同一患者的历次住院（按入院时间倒序） */
    public List<EncounterVisitVO> listVisitsByEncounterId(String encounterId) {
        Encounter current = require(encounterId);
        List<Encounter> list = encounterMapper.selectList(new LambdaQueryWrapper<Encounter>()
                .eq(Encounter::getPatientId, current.getPatientId())
                .orderByDesc(Encounter::getAdmitDate)
                .orderByDesc(Encounter::getCreatedAt));
        List<EncounterVisitVO> result = new ArrayList<EncounterVisitVO>();
        for (Encounter e : list) {
            result.add(toVisitVo(e));
        }
        return result;
    }

    @Transactional
    public EncounterVO readmit(String encounterId, ReadmitEncounterRequest req) {
        Encounter src = require(encounterId);
        if (!"discharged".equals(src.getStatus())) {
            throw new BusinessException(400, "仅出院患者可办理重新入院");
        }
        long active = encounterMapper.selectCount(new LambdaQueryWrapper<Encounter>()
                .eq(Encounter::getPatientId, src.getPatientId())
                .eq(Encounter::getStatus, "inpatient"));
        if (active > 0) {
            throw new BusinessException(400, "该患者已在院，请勿重复入院");
        }
        LocalDate today = LocalDate.now(CLINIC_ZONE);
        Encounter neu = new Encounter();
        neu.setId(java.util.UUID.randomUUID().toString().replace("-", ""));
        neu.setPatientId(src.getPatientId());
        neu.setStatus("inpatient");
        neu.setAdmitDate(today);
        neu.setDischargeDate(null);
        neu.setHospNo(nextHospNo(src.getHospNo()));
        neu.setVisitNo("V" + today.toString().replace("-", "") + neu.getId().substring(0, 6));
        neu.setDeptName(pickText(req == null ? null : req.getDeptName(), src.getDeptName()));
        neu.setWardName(pickText(req == null ? null : req.getWardName(), src.getWardName()));
        neu.setBedNo(pickText(req == null ? null : req.getBedNo(), "待分配"));
        neu.setAdmitDiagnosis(src.getAdmitDiagnosis());
        neu.setHeightCm(src.getHeightCm());
        neu.setWeightKg(src.getWeightKg());
        neu.setBmi(src.getBmi());
        neu.setBalance(BigDecimal.ZERO);
        neu.setManagerName(src.getManagerName());
        neu.setRisk(src.getRisk());
        neu.setScreenSummary("-");
        neu.setAssessSummary("-");
        neu.setDiagnosisSummary("-");
        neu.setTreatSummary("未开");
        neu.setConsultSummary("-");
        neu.setLabAbnormal("-");
        neu.setRoundPlan("-");
        neu.setTagsJson(src.getTagsJson());
        neu.setStarred(false);
        neu.setInWorkbench(false);
        neu.setAgeYears(src.getAgeYears());
        neu.setAgeMonths(src.getAgeMonths());
        neu.setCreatedAt(LocalDateTime.now(CLINIC_ZONE));
        encounterMapper.insert(neu);

        ClinicReadmitLog log = new ClinicReadmitLog();
        log.setId(java.util.UUID.randomUUID().toString().replace("-", ""));
        log.setPatientId(src.getPatientId());
        log.setFromEncounterId(src.getId());
        log.setToEncounterId(neu.getId());
        log.setOperatorName(currentOperatorName());
        log.setReadmitAt(LocalDateTime.now(CLINIC_ZONE));
        readmitLogMapper.insert(log);

        Patient p = patientMapper.selectById(src.getPatientId());
        return toVo(neu, p);
    }

    private String currentOperatorName() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && StringUtils.hasText(auth.getName())) {
            return auth.getName();
        }
        return "营养科";
    }

    private String pickText(String preferred, String fallback) {
        if (StringUtils.hasText(preferred)) {
            return preferred.trim();
        }
        return StringUtils.hasText(fallback) ? fallback : "-";
    }

    private String nextHospNo(String previous) {
        String base = StringUtils.hasText(previous) ? previous.trim() : "ZY";
        if (base.matches(".*-[0-9]+$")) {
            int idx = base.lastIndexOf('-');
            String prefix = base.substring(0, idx);
            int n = Integer.parseInt(base.substring(idx + 1));
            return prefix + "-" + (n + 1);
        }
        return base + "-2";
    }

    private EncounterVisitVO toVisitVo(Encounter e) {
        EncounterVisitVO vo = new EncounterVisitVO();
        vo.setId(e.getId());
        vo.setHospNo(e.getHospNo());
        vo.setStatus(e.getStatus());
        vo.setAdmitDate(e.getAdmitDate());
        vo.setDischargeDate(e.getDischargeDate());
        vo.setDeptName(e.getDeptName());
        vo.setWardName(e.getWardName());
        vo.setBedNo(e.getBedNo());
        return vo;
    }

    @Transactional
    public EncounterVO toggleStar(String id) {
        Encounter e = require(id);
        e.setStarred(!Boolean.TRUE.equals(e.getStarred()));
        encounterMapper.updateById(e);
        return toVo(e, patientMapper.selectById(e.getPatientId()));
    }

    @Transactional
    public EncounterVO toggleWorkbench(String id) {
        Encounter e = require(id);
        e.setInWorkbench(!Boolean.TRUE.equals(e.getInWorkbench()));
        encounterMapper.updateById(e);
        return toVo(e, patientMapper.selectById(e.getPatientId()));
    }

    @Transactional
    public EncounterVO updateProfile(String id, UpdateEncounterProfileRequest req) {
        Encounter e = require(id);
        if (req.getHeightCm() != null) {
            e.setHeightCm(req.getHeightCm());
        }
        if (req.getWeightKg() != null) {
            e.setWeightKg(req.getWeightKg());
        }
        if (req.getManagerName() != null) {
            e.setManagerName(req.getManagerName().trim());
        }
        if (req.getTags() != null) {
            e.setTagsJson(writeTags(req.getTags()));
        }
        recalculateBmi(e);
        encounterMapper.updateById(e);
        return toVo(e, patientMapper.selectById(e.getPatientId()));
    }

    @Transactional
    public int addTagToEncounters(List<String> encounterIds, String tag) {
        if (encounterIds == null || encounterIds.isEmpty() || !StringUtils.hasText(tag)) {
            return 0;
        }
        String cleanTag = tag.trim();
        int updated = 0;
        for (String id : encounterIds) {
            if (!StringUtils.hasText(id)) continue;
            Encounter e = encounterMapper.selectById(id.trim());
            if (e == null) continue;
            List<String> tags = new ArrayList<String>(parseTags(e.getTagsJson()));
            if (!tags.contains(cleanTag)) {
                tags.add(cleanTag);
                e.setTagsJson(writeTags(tags));
                encounterMapper.updateById(e);
                updated++;
            }
        }
        return updated;
    }

    private void recalculateBmi(Encounter e) {
        if (e.getHeightCm() == null || e.getWeightKg() == null) return;
        if (e.getHeightCm().compareTo(BigDecimal.ZERO) <= 0) return;
        BigDecimal meters = e.getHeightCm().divide(new BigDecimal("100"), 4, RoundingMode.HALF_UP);
        if (meters.compareTo(BigDecimal.ZERO) <= 0) return;
        BigDecimal bmi = e.getWeightKg().divide(meters.multiply(meters), 1, RoundingMode.HALF_UP);
        e.setBmi(bmi);
    }

    private String writeTags(List<String> tags) {
        try {
            Set<String> set = new LinkedHashSet<String>();
            if (tags != null) {
                for (String t : tags) {
                    if (StringUtils.hasText(t)) set.add(t.trim());
                }
            }
            return objectMapper.writeValueAsString(new ArrayList<String>(set));
        } catch (Exception ex) {
            return "[]";
        }
    }

    private Encounter require(String id) {
        Encounter e = encounterMapper.selectById(id);
        if (e == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        return e;
    }

    private boolean hasRoundPlan(String roundPlan) {
        return StringUtils.hasText(roundPlan) && !"-".equals(roundPlan.trim());
    }

    private LocalDate parseDate(String raw) {
        if (!StringUtils.hasText(raw)) return null;
        try {
            return LocalDate.parse(raw.trim());
        } catch (Exception ex) {
            return null;
        }
    }

    private Map<String, Patient> loadPatients(List<Encounter> encounters) {
        if (encounters.isEmpty()) {
            return Collections.emptyMap();
        }
        List<String> ids = encounters.stream().map(Encounter::getPatientId).distinct().collect(Collectors.toList());
        List<Patient> patients = patientMapper.selectBatchIds(ids);
        Map<String, Patient> map = new HashMap<String, Patient>();
        for (Patient p : patients) {
            map.put(p.getId(), p);
        }
        return map;
    }

    private EncounterVO toVo(Encounter e, Patient p) {
        EncounterVO vo = new EncounterVO();
        vo.setId(e.getId());
        vo.setPatientId(e.getPatientId());
        vo.setPatientName(p == null ? "-" : p.getName());
        vo.setSex(p == null ? null : p.getSex());
        vo.setAgeYears(e.getAgeYears());
        vo.setAgeMonths(e.getAgeMonths());
        vo.setVisitNo(e.getVisitNo());
        vo.setHospNo(e.getHospNo());
        vo.setStatus(e.getStatus());
        vo.setAdmitDate(e.getAdmitDate());
        vo.setDischargeDate(e.getDischargeDate());
        vo.setDeptName(e.getDeptName());
        vo.setWardName(e.getWardName());
        vo.setBedNo(e.getBedNo());
        vo.setAdmitDiagnosis(e.getAdmitDiagnosis());
        vo.setHeightCm(e.getHeightCm());
        vo.setWeightKg(e.getWeightKg());
        vo.setBmi(e.getBmi());
        vo.setBalance(e.getBalance());
        vo.setManagerName(e.getManagerName());
        vo.setRisk(e.getRisk());
        vo.setScreenSummary(dash(e.getScreenSummary()));
        vo.setAssessSummary(dash(e.getAssessSummary()));
        vo.setDiagnosisSummary(dash(e.getDiagnosisSummary()));
        vo.setTreatSummary(dash(e.getTreatSummary()));
        vo.setConsultSummary(dash(e.getConsultSummary()));
        vo.setLabAbnormal(dash(e.getLabAbnormal()));
        vo.setRoundPlan(dash(e.getRoundPlan()));
        vo.setTags(parseTags(e.getTagsJson()));
        vo.setStarred(Boolean.TRUE.equals(e.getStarred()));
        vo.setInWorkbench(Boolean.TRUE.equals(e.getInWorkbench()));
        return vo;
    }

    private String dash(String v) {
        return StringUtils.hasText(v) ? v : "-";
    }

    private List<String> parseTags(String json) {
        if (!StringUtils.hasText(json)) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {
            });
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }
}
