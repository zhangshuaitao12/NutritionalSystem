package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.CreateLabReportRequest;
import com.nutrition.clinic.dto.LabCurvePointVO;
import com.nutrition.clinic.dto.LabItemVO;
import com.nutrition.clinic.dto.LabReportVO;
import com.nutrition.clinic.entity.ClinicLabItem;
import com.nutrition.clinic.entity.ClinicLabReport;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.mapper.ClinicLabItemMapper;
import com.nutrition.clinic.mapper.ClinicLabReportMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import javax.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class LabService {

    private static final String STATUS_ACTIVE = "已审核";
    private static final String STATUS_VOID = "已作废";
    private static final String TYPE_LIS = "LIS";
    private static final String TYPE_MANUAL = "手工";

    private final ClinicLabReportMapper reportMapper;
    private final ClinicLabItemMapper itemMapper;
    private final EncounterMapper encounterMapper;

    public LabService(ClinicLabReportMapper reportMapper,
                      ClinicLabItemMapper itemMapper,
                      EncounterMapper encounterMapper) {
        this.reportMapper = reportMapper;
        this.itemMapper = itemMapper;
        this.encounterMapper = encounterMapper;
    }

    public List<LabReportVO> listByEncounter(String encounterId, Boolean onlyAbnormal) {
        requireEncounter(encounterId);
        LambdaQueryWrapper<ClinicLabReport> q = new LambdaQueryWrapper<ClinicLabReport>()
                .eq(ClinicLabReport::getEncounterId, encounterId)
                .orderByDesc(ClinicLabReport::getReportTime);
        if (Boolean.TRUE.equals(onlyAbnormal)) {
            q.eq(ClinicLabReport::getAbnormal, true);
        }
        List<ClinicLabReport> rows = reportMapper.selectList(q);
        return toVoList(rows);
    }

    public LabReportVO getById(String id) {
        ClinicLabReport row = reportMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "检验报告不存在");
        }
        List<ClinicLabItem> items = itemsForReport(id);
        return toVo(row, items);
    }

    @Transactional
    public int syncFromLis(String encounterId) {
        Encounter e = requireEncounter(encounterId);
        List<HospitalLabStub.ReportTemplate> templates = HospitalLabStub.templates(e.getPatientId());
        if (templates.isEmpty()) {
            throw new BusinessException(404, "暂无 LIS 演示数据（未配置该患者）");
        }
        LocalDateTime now = LocalDateTime.now();
        int added = 0;
        for (HospitalLabStub.ReportTemplate tpl : templates) {
            String reportId = encounterId + "-" + tpl.stubId;
            ClinicLabReport existing = reportMapper.selectById(reportId);
            if (existing != null && STATUS_VOID.equals(existing.getStatus())) {
                continue;
            }
            boolean insert = existing == null;
            ClinicLabReport row = insert ? new ClinicLabReport() : existing;
            if (insert) {
                row.setId(reportId);
                row.setEncounterId(encounterId);
                row.setPatientId(e.getPatientId());
                row.setCreatedAt(now);
                added++;
            }
            row.setReportName(tpl.title);
            row.setProjectName(tpl.projectName);
            row.setTitle(tpl.title);
            row.setReportTime(now);
            row.setApplyTime(now);
            row.setSpecimen(tpl.specimen);
            row.setSource(TYPE_LIS);
            row.setReportType(TYPE_LIS);
            row.setStatus(STATUS_ACTIVE);
            row.setApplyDept(StringUtils.hasText(e.getDeptName()) ? e.getDeptName() : "营养科");
            row.setClinicalNote(tpl.clinicalNote);
            row.setReportUrl(tpl.reportUrl);
            row.setAbnormal(computeAbnormal(tpl.items));
            row.setSummary(buildSummary(tpl.items));
            if (insert) {
                reportMapper.insert(row);
                itemMapper.delete(new LambdaQueryWrapper<ClinicLabItem>().eq(ClinicLabItem::getReportId, reportId));
                insertItems(reportId, tpl.items, 0);
            } else {
                reportMapper.updateById(row);
            }
        }
        return added;
    }

    @Transactional
    public LabReportVO createManual(String encounterId, CreateLabReportRequest req, HttpServletRequest request) {
        Encounter e = requireEncounter(encounterId);
        validateCreate(req);
        LocalDateTime now = LocalDateTime.now();
        String reportId = UUID.randomUUID().toString().replace("-", "");
        String projectName = trim(req.getProjectName());
        String title = StringUtils.hasText(trim(req.getTitle())) ? trim(req.getTitle()) : projectName;

        ClinicLabReport row = new ClinicLabReport();
        row.setId(reportId);
        row.setEncounterId(encounterId);
        row.setPatientId(e.getPatientId());
        row.setReportName(title);
        row.setProjectName(projectName);
        row.setTitle(title);
        row.setReportTime(now);
        row.setApplyTime(now);
        row.setSpecimen(trim(req.getSpecimen()));
        row.setSource(TYPE_MANUAL);
        row.setReportType(TYPE_MANUAL);
        row.setStatus(STATUS_ACTIVE);
        row.setApplyDept("营养科");
        String doctor = (String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME);
        row.setApplyDoctor(StringUtils.hasText(doctor) ? doctor : "营养科");
        row.setAbnormal(computeAbnormalFromRequest(req.getItems()));
        row.setSummary(buildSummaryFromRequest(req.getItems()));
        row.setCreatedAt(now);
        reportMapper.insert(row);

        int sort = 0;
        for (CreateLabReportRequest.CreateLabItemRequest it : req.getItems()) {
            if (!StringUtils.hasText(trim(it.getItemName())) || !StringUtils.hasText(trim(it.getResultValue()))) {
                continue;
            }
            ClinicLabItem item = new ClinicLabItem();
            item.setId(UUID.randomUUID().toString().replace("-", ""));
            item.setReportId(reportId);
            item.setItemName(trim(it.getItemName()));
            item.setResultValue(trim(it.getResultValue()));
            item.setUnit(trim(it.getUnit()));
            item.setRefRange(trim(it.getRefRange()));
            item.setFlag(normalizeFlag(it.getFlag()));
            item.setSortNo(sort++);
            item.setStarred(false);
            itemMapper.insert(item);
        }
        return getById(reportId);
    }

    @Transactional
    public LabReportVO voidReport(String reportId) {
        ClinicLabReport row = reportMapper.selectById(reportId);
        if (row == null) {
            throw new BusinessException(404, "检验报告不存在");
        }
        if (STATUS_VOID.equals(row.getStatus())) {
            throw new BusinessException(400, "报告已作废");
        }
        row.setStatus(STATUS_VOID);
        reportMapper.updateById(row);
        return getById(reportId);
    }

    @Transactional
    public LabItemVO toggleItemStar(String itemId) {
        ClinicLabItem item = itemMapper.selectById(itemId);
        if (item == null) {
            throw new BusinessException(404, "检验指标不存在");
        }
        boolean on = !Boolean.TRUE.equals(item.getStarred());
        item.setStarred(on);
        itemMapper.updateById(item);
        return toItemVo(item);
    }

    public List<LabCurvePointVO> curveByItemName(String encounterId, String itemName) {
        Encounter e = requireEncounter(encounterId);
        if (!StringUtils.hasText(itemName)) {
            throw new BusinessException(400, "指标名称不能为空");
        }
        String name = itemName.trim();
        List<ClinicLabReport> reports = reportMapper.selectList(new LambdaQueryWrapper<ClinicLabReport>()
                .eq(ClinicLabReport::getPatientId, e.getPatientId())
                .and(w -> w.isNull(ClinicLabReport::getStatus).or().ne(ClinicLabReport::getStatus, STATUS_VOID))
                .orderByAsc(ClinicLabReport::getReportTime));
        if (reports.isEmpty()) {
            return Collections.emptyList();
        }
        List<String> reportIds = reports.stream().map(ClinicLabReport::getId).collect(Collectors.toList());
        List<ClinicLabItem> items = itemMapper.selectList(new LambdaQueryWrapper<ClinicLabItem>()
                .in(ClinicLabItem::getReportId, reportIds)
                .eq(ClinicLabItem::getItemName, name)
                .orderByAsc(ClinicLabItem::getSortNo));
        Map<String, ClinicLabReport> reportMap = new HashMap<String, ClinicLabReport>();
        for (ClinicLabReport r : reports) {
            reportMap.put(r.getId(), r);
        }
        List<LabCurvePointVO> points = new ArrayList<LabCurvePointVO>();
        for (ClinicLabItem it : items) {
            ClinicLabReport r = reportMap.get(it.getReportId());
            if (r == null) {
                continue;
            }
            LabCurvePointVO p = new LabCurvePointVO();
            p.setReportId(r.getId());
            p.setReportTime(r.getReportTime());
            p.setResultValue(it.getResultValue());
            p.setUnit(it.getUnit());
            p.setFlag(it.getFlag());
            p.setRefRange(it.getRefRange());
            String rt = r.getTitle();
            if (!StringUtils.hasText(rt)) {
                rt = r.getReportName();
            }
            if (!StringUtils.hasText(rt)) {
                rt = r.getProjectName();
            }
            p.setReportTitle(rt);
            points.add(p);
        }
        points.sort(new Comparator<LabCurvePointVO>() {
            @Override
            public int compare(LabCurvePointVO a, LabCurvePointVO b) {
                if (a.getReportTime() == null && b.getReportTime() == null) {
                    return 0;
                }
                if (a.getReportTime() == null) {
                    return -1;
                }
                if (b.getReportTime() == null) {
                    return 1;
                }
                return a.getReportTime().compareTo(b.getReportTime());
            }
        });
        return points;
    }

    public boolean isActiveReport(ClinicLabReport row) {
        if (row == null) {
            return false;
        }
        String st = row.getStatus();
        return st == null || !STATUS_VOID.equals(st);
    }

    private List<LabReportVO> toVoList(List<ClinicLabReport> rows) {
        if (rows.isEmpty()) {
            return Collections.emptyList();
        }
        List<String> ids = rows.stream().map(ClinicLabReport::getId).collect(Collectors.toList());
        List<ClinicLabItem> items = itemMapper.selectList(new LambdaQueryWrapper<ClinicLabItem>()
                .in(ClinicLabItem::getReportId, ids)
                .orderByAsc(ClinicLabItem::getSortNo));
        Map<String, List<ClinicLabItem>> map = new HashMap<String, List<ClinicLabItem>>();
        for (ClinicLabItem it : items) {
            List<ClinicLabItem> list = map.get(it.getReportId());
            if (list == null) {
                list = new ArrayList<ClinicLabItem>();
                map.put(it.getReportId(), list);
            }
            list.add(it);
        }
        List<LabReportVO> result = new ArrayList<LabReportVO>();
        for (ClinicLabReport row : rows) {
            result.add(toVo(row, map.get(row.getId())));
        }
        return result;
    }

    private List<ClinicLabItem> itemsForReport(String reportId) {
        return itemMapper.selectList(new LambdaQueryWrapper<ClinicLabItem>()
                .eq(ClinicLabItem::getReportId, reportId)
                .orderByAsc(ClinicLabItem::getSortNo));
    }

    private LabReportVO toVo(ClinicLabReport row, List<ClinicLabItem> items) {
        LabReportVO vo = new LabReportVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setReportName(row.getReportName());
        vo.setProjectName(StringUtils.hasText(row.getProjectName()) ? row.getProjectName() : row.getReportName());
        vo.setTitle(StringUtils.hasText(row.getTitle()) ? row.getTitle() : row.getReportName());
        vo.setReportTime(row.getReportTime());
        vo.setSpecimen(row.getSpecimen());
        vo.setSource(row.getSource());
        vo.setReportType(StringUtils.hasText(row.getReportType()) ? row.getReportType()
                : (TYPE_MANUAL.equals(row.getSource()) ? TYPE_MANUAL : TYPE_LIS));
        vo.setStatus(StringUtils.hasText(row.getStatus()) ? row.getStatus() : STATUS_ACTIVE);
        vo.setApplyDept(row.getApplyDept());
        vo.setApplyDoctor(row.getApplyDoctor());
        vo.setApplyTime(row.getApplyTime());
        vo.setClinicalNote(row.getClinicalNote());
        vo.setReportUrl(row.getReportUrl());
        vo.setAbnormal(row.getAbnormal());
        vo.setSummary(row.getSummary());
        if (items != null) {
            for (ClinicLabItem it : items) {
                vo.getItems().add(toItemVo(it));
            }
        }
        return vo;
    }

    private LabItemVO toItemVo(ClinicLabItem it) {
        LabItemVO iv = new LabItemVO();
        iv.setId(it.getId());
        iv.setItemCode(it.getItemCode());
        iv.setItemName(it.getItemName());
        iv.setResultValue(it.getResultValue());
        iv.setUnit(it.getUnit());
        iv.setRefRange(it.getRefRange());
        iv.setFlag(it.getFlag());
        iv.setStarred(Boolean.TRUE.equals(it.getStarred()));
        return iv;
    }

    private void insertItems(String reportId, List<HospitalLabStub.ItemTemplate> tplItems, int startSort) {
        int sort = startSort;
        for (HospitalLabStub.ItemTemplate it : tplItems) {
            ClinicLabItem item = new ClinicLabItem();
            item.setId(UUID.randomUUID().toString().replace("-", ""));
            item.setReportId(reportId);
            item.setItemName(it.itemName);
            item.setResultValue(it.resultValue);
            item.setUnit(it.unit);
            item.setRefRange(it.refRange);
            item.setFlag(normalizeFlag(it.flag));
            item.setSortNo(sort++);
            item.setStarred(false);
            itemMapper.insert(item);
        }
    }

    private boolean computeAbnormal(List<HospitalLabStub.ItemTemplate> items) {
        if (items == null) {
            return false;
        }
        for (HospitalLabStub.ItemTemplate it : items) {
            if (isAbnormalFlag(it.flag)) {
                return true;
            }
        }
        return false;
    }

    private boolean computeAbnormalFromRequest(List<CreateLabReportRequest.CreateLabItemRequest> items) {
        if (items == null) {
            return false;
        }
        for (CreateLabReportRequest.CreateLabItemRequest it : items) {
            if (isAbnormalFlag(it.getFlag())) {
                return true;
            }
        }
        return false;
    }

    private String buildSummary(List<HospitalLabStub.ItemTemplate> items) {
        if (items == null) {
            return "大致正常";
        }
        for (HospitalLabStub.ItemTemplate it : items) {
            if (isAbnormalFlag(it.flag)) {
                return it.itemName + " " + it.resultValue + (StringUtils.hasText(it.unit) ? it.unit : "") + flagArrow(it.flag);
            }
        }
        return "大致正常";
    }

    private String buildSummaryFromRequest(List<CreateLabReportRequest.CreateLabItemRequest> items) {
        if (items == null) {
            return "大致正常";
        }
        for (CreateLabReportRequest.CreateLabItemRequest it : items) {
            if (isAbnormalFlag(it.getFlag())) {
                return it.getItemName() + " " + it.getResultValue() + flagArrow(it.getFlag());
            }
        }
        return "大致正常";
    }

    private String flagArrow(String flag) {
        if ("H".equalsIgnoreCase(flag)) {
            return " ↑";
        }
        if ("L".equalsIgnoreCase(flag)) {
            return " ↓";
        }
        return "";
    }

    private boolean isAbnormalFlag(String flag) {
        if (!StringUtils.hasText(flag)) {
            return false;
        }
        String f = flag.trim().toUpperCase();
        return "H".equals(f) || "L".equals(f);
    }

    private String normalizeFlag(String flag) {
        if (!StringUtils.hasText(flag)) {
            return "";
        }
        String f = flag.trim().toUpperCase();
        if ("H".equals(f) || "L".equals(f) || "N".equals(f)) {
            return f;
        }
        if (f.contains("高") || f.contains("↑")) {
            return "H";
        }
        if (f.contains("低") || f.contains("↓")) {
            return "L";
        }
        return f;
    }

    private void validateCreate(CreateLabReportRequest req) {
        if (req == null || !StringUtils.hasText(trim(req.getProjectName()))) {
            throw new BusinessException(400, "项目名称不能为空");
        }
        int valid = 0;
        if (req.getItems() != null) {
            for (CreateLabReportRequest.CreateLabItemRequest it : req.getItems()) {
                if (StringUtils.hasText(trim(it.getItemName())) && StringUtils.hasText(trim(it.getResultValue()))) {
                    valid++;
                }
            }
        }
        if (valid < 1) {
            throw new BusinessException(400, "至少填写一条完整指标（名称+结果）");
        }
    }

    private String trim(String s) {
        return s == null ? null : s.trim();
    }

    private Encounter requireEncounter(String id) {
        Encounter e = encounterMapper.selectById(id);
        if (e == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        return e;
    }
}