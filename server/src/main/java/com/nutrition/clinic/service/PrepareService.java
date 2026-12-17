package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.PrepareOrderVO;
import com.nutrition.clinic.dto.PrepareWoItemVO;
import com.nutrition.clinic.dto.PrepareWorkOrderVO;
import com.nutrition.clinic.entity.ClinicPrepareOrder;
import com.nutrition.clinic.entity.ClinicPrepareWoItem;
import com.nutrition.clinic.entity.ClinicPrepareWorkOrder;
import com.nutrition.clinic.mapper.ClinicPrepareOrderMapper;
import com.nutrition.clinic.mapper.ClinicPrepareWoItemMapper;
import com.nutrition.clinic.mapper.ClinicPrepareWorkOrderMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import javax.servlet.http.HttpServletRequest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PrepareService {

    private final ClinicPrepareOrderMapper orderMapper;
    private final ClinicPrepareWorkOrderMapper workOrderMapper;
    private final ClinicPrepareWoItemMapper itemMapper;

    public PrepareService(ClinicPrepareOrderMapper orderMapper,
                          ClinicPrepareWorkOrderMapper workOrderMapper,
                          ClinicPrepareWoItemMapper itemMapper) {
        this.orderMapper = orderMapper;
        this.workOrderMapper = workOrderMapper;
        this.itemMapper = itemMapper;
    }

    public Map<String, Object> listOrders(String execFrom, String execTo, String formType, String execMeal,
                                         String deptName, String wardName, String name, String hospNo,
                                         String product, String status, String focus) {
        LambdaQueryWrapper<ClinicPrepareOrder> q = new LambdaQueryWrapper<ClinicPrepareOrder>()
                .orderByAsc(ClinicPrepareOrder::getExecDate)
                .orderByAsc(ClinicPrepareOrder::getExecMeal)
                .orderByAsc(ClinicPrepareOrder::getId);

        LocalDate today = LocalDate.now();
        LocalDate from = StringUtils.hasText(execFrom) ? LocalDate.parse(execFrom.trim()) : today.minusDays(3);
        LocalDate to = StringUtils.hasText(execTo) ? LocalDate.parse(execTo.trim()) : today.plusDays(1);
        q.ge(ClinicPrepareOrder::getExecDate, from).le(ClinicPrepareOrder::getExecDate, to);

        if (StringUtils.hasText(formType)) q.eq(ClinicPrepareOrder::getFormType, formType.trim());
        if (StringUtils.hasText(execMeal)) q.eq(ClinicPrepareOrder::getExecMeal, execMeal.trim());
        if (StringUtils.hasText(deptName)) q.eq(ClinicPrepareOrder::getDeptName, deptName.trim());
        if (StringUtils.hasText(wardName)) q.eq(ClinicPrepareOrder::getWardName, wardName.trim());
        if (StringUtils.hasText(name)) q.like(ClinicPrepareOrder::getPatientName, name.trim());
        if (StringUtils.hasText(hospNo)) q.like(ClinicPrepareOrder::getHospNo, hospNo.trim());
        if (StringUtils.hasText(product)) q.like(ClinicPrepareOrder::getProductName, product.trim());

        List<ClinicPrepareOrder> rows = orderMapper.selectList(q);
        List<PrepareOrderVO> all = new ArrayList<PrepareOrderVO>();
        for (ClinicPrepareOrder row : rows) {
            all.add(toOrderVo(row, today));
        }

        Map<String, Object> focusStats = focusStats(all);
        Map<String, Object> statusStats = statusStats(filterByFocus(all, focus));
        List<PrepareOrderVO> list = filterByFocus(all, focus);
        if (StringUtils.hasText(status)) {
            list = list.stream().filter(x -> status.equals(x.getStatus())).collect(Collectors.toList());
        }

        Map<String, Object> result = new LinkedHashMap<String, Object>();
        result.put("list", list);
        result.put("focusStats", focusStats);
        result.put("statusStats", statusStats);
        return result;
    }

    @Transactional
    public PrepareWorkOrderVO createWorkOrder(List<String> ids, HttpServletRequest request) {
        if (ids == null || ids.isEmpty()) {
            throw new BusinessException(400, "请先勾选订单");
        }
        List<ClinicPrepareOrder> orders = orderMapper.selectBatchIds(ids);
        if (orders.size() != ids.size()) {
            throw new BusinessException(404, "部分订单不存在");
        }
        for (ClinicPrepareOrder o : orders) {
            if ("done".equals(o.getStatus())) {
                throw new BusinessException(400, "已配制订单不可创建工单");
            }
        }
        String creator = (String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME);
        String id = UUID.randomUUID().toString().replace("-", "");
        String woNo = "PG" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE)
                + String.format("%03d", (int) (Math.random() * 900 + 100));

        LocalDate min = null;
        LocalDate max = null;
        int qtyTotal = 0;
        for (ClinicPrepareOrder o : orders) {
            if (min == null || o.getExecDate().isBefore(min)) min = o.getExecDate();
            if (max == null || o.getExecDate().isAfter(max)) max = o.getExecDate();
            qtyTotal += o.getQty() == null ? 0 : o.getQty();
        }

        ClinicPrepareWorkOrder wo = new ClinicPrepareWorkOrder();
        wo.setId(id);
        wo.setWoNo(woNo);
        wo.setStatus("preparing");
        wo.setCreatorName(StringUtils.hasText(creator) ? creator : "配制员");
        wo.setExecDateFrom(min);
        wo.setExecDateTo(max);
        wo.setOrderCount(orders.size());
        wo.setQtyTotal(qtyTotal);
        wo.setHasException(false);
        wo.setCreatedAt(LocalDateTime.now());
        workOrderMapper.insert(wo);

        for (ClinicPrepareOrder o : orders) {
            ClinicPrepareWoItem item = new ClinicPrepareWoItem();
            item.setId(UUID.randomUUID().toString().replace("-", ""));
            item.setWorkOrderId(id);
            item.setPrepareOrderId(o.getId());
            item.setProductName(o.getProductName());
            item.setFormType(o.getFormType());
            item.setVolumeText(o.getVolumeText());
            item.setExecDate(o.getExecDate());
            item.setExecMeal(o.getExecMeal());
            item.setHospNo(o.getHospNo());
            item.setPatientName(o.getPatientName());
            item.setSex(o.getSex());
            item.setAgeYears(o.getAgeYears());
            item.setDeptName(o.getDeptName());
            item.setWardName(o.getWardName());
            item.setBedNo(o.getBedNo());
            item.setQty(o.getQty());
            item.setUnit(o.getUnit());
            item.setLineStatus("normal");
            itemMapper.insert(item);

            o.setStatus("preparing");
            o.setWorkOrderId(id);
            orderMapper.updateById(o);
        }
        return getWorkOrder(id);
    }

    @Transactional
    public Map<String, Object> confirmOrders(List<String> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new BusinessException(400, "请先勾选订单");
        }
        int updated = 0;
        for (String id : ids) {
            ClinicPrepareOrder o = orderMapper.selectById(id);
            if (o == null) continue;
            if (StringUtils.hasText(o.getWorkOrderId())) {
                throw new BusinessException(400, "已挂配制工单的订单请到「配制工单」执行确定");
            }
            if ("pending".equals(o.getStatus())) {
                o.setStatus("preparing");
                orderMapper.updateById(o);
                updated++;
            } else if ("preparing".equals(o.getStatus())) {
                o.setStatus("done");
                orderMapper.updateById(o);
                updated++;
            }
        }
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("updated", updated);
        return m;
    }

    public Map<String, Object> listWorkOrders(String createdFrom, String createdTo, String execFrom, String execTo,
                                             String woNo, String creator, String status) {
        LambdaQueryWrapper<ClinicPrepareWorkOrder> q = new LambdaQueryWrapper<ClinicPrepareWorkOrder>()
                .orderByDesc(ClinicPrepareWorkOrder::getCreatedAt);
        if (StringUtils.hasText(createdFrom)) {
            q.ge(ClinicPrepareWorkOrder::getCreatedAt, LocalDate.parse(createdFrom.trim()).atStartOfDay());
        }
        if (StringUtils.hasText(createdTo)) {
            q.le(ClinicPrepareWorkOrder::getCreatedAt, LocalDate.parse(createdTo.trim()).atTime(23, 59, 59));
        }
        if (StringUtils.hasText(execFrom)) {
            q.ge(ClinicPrepareWorkOrder::getExecDateFrom, LocalDate.parse(execFrom.trim()));
        }
        if (StringUtils.hasText(execTo)) {
            q.le(ClinicPrepareWorkOrder::getExecDateTo, LocalDate.parse(execTo.trim()));
        }
        if (StringUtils.hasText(woNo)) q.like(ClinicPrepareWorkOrder::getWoNo, woNo.trim());
        if (StringUtils.hasText(creator)) q.like(ClinicPrepareWorkOrder::getCreatorName, creator.trim());
        if (StringUtils.hasText(status)) q.eq(ClinicPrepareWorkOrder::getStatus, status.trim());

        List<ClinicPrepareWorkOrder> rows = workOrderMapper.selectList(q);
        List<PrepareWorkOrderVO> list = new ArrayList<PrepareWorkOrderVO>();
        for (ClinicPrepareWorkOrder row : rows) {
            list.add(toWoVo(row, false));
        }

        long preparing = workOrderMapper.selectCount(new LambdaQueryWrapper<ClinicPrepareWorkOrder>()
                .eq(ClinicPrepareWorkOrder::getStatus, "preparing"));
        long done = workOrderMapper.selectCount(new LambdaQueryWrapper<ClinicPrepareWorkOrder>()
                .eq(ClinicPrepareWorkOrder::getStatus, "done"));

        Map<String, Object> stats = new LinkedHashMap<String, Object>();
        stats.put("total", (int) (preparing + done));
        stats.put("preparing", (int) preparing);
        stats.put("done", (int) done);

        Map<String, Object> result = new LinkedHashMap<String, Object>();
        result.put("list", list);
        result.put("stats", stats);
        return result;
    }

    public PrepareWorkOrderVO getWorkOrder(String id) {
        ClinicPrepareWorkOrder wo = workOrderMapper.selectById(id);
        if (wo == null) {
            throw new BusinessException(404, "配制工单不存在");
        }
        return toWoVo(wo, true);
    }

    @Transactional
    public PrepareWorkOrderVO confirmWorkOrder(String id) {
        ClinicPrepareWorkOrder wo = workOrderMapper.selectById(id);
        if (wo == null) {
            throw new BusinessException(404, "配制工单不存在");
        }
        if (!"preparing".equals(wo.getStatus())) {
            throw new BusinessException(400, "仅配制中工单可执行确定");
        }
        List<ClinicPrepareWoItem> items = itemMapper.selectList(new LambdaQueryWrapper<ClinicPrepareWoItem>()
                .eq(ClinicPrepareWoItem::getWorkOrderId, id));
        for (ClinicPrepareWoItem item : items) {
            if ("exception".equals(item.getLineStatus())) {
                continue;
            }
            ClinicPrepareOrder order = orderMapper.selectById(item.getPrepareOrderId());
            if (order != null) {
                order.setStatus("done");
                orderMapper.updateById(order);
            }
        }
        wo.setStatus("done");
        workOrderMapper.updateById(wo);
        return getWorkOrder(id);
    }

    @Transactional
    public PrepareWorkOrderVO markException(String itemId, String note) {
        ClinicPrepareWoItem item = itemMapper.selectById(itemId);
        if (item == null) {
            throw new BusinessException(404, "工单明细不存在");
        }
        item.setLineStatus("exception");
        item.setExceptionNote(StringUtils.hasText(note) ? note.trim() : "异常");
        itemMapper.updateById(item);
        ClinicPrepareWorkOrder wo = workOrderMapper.selectById(item.getWorkOrderId());
        if (wo != null) {
            wo.setHasException(true);
            workOrderMapper.updateById(wo);
        }
        return getWorkOrder(item.getWorkOrderId());
    }

    private Map<String, Object> focusStats(List<PrepareOrderVO> all) {
        int overdue = 0, today = 0, tomorrow = 0;
        for (PrepareOrderVO v : all) {
            if ("overdue".equals(v.getFocus())) overdue++;
            else if ("today".equals(v.getFocus())) today++;
            else if ("tomorrow".equals(v.getFocus())) tomorrow++;
        }
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("all", all.size());
        m.put("overdue", overdue);
        m.put("today", today);
        m.put("tomorrow", tomorrow);
        return m;
    }

    private Map<String, Object> statusStats(List<PrepareOrderVO> list) {
        int pending = 0, preparing = 0, done = 0;
        int qtyPending = 0, qtyPreparing = 0, qtyDone = 0;
        for (PrepareOrderVO v : list) {
            int q = v.getQty() == null ? 0 : v.getQty();
            if ("pending".equals(v.getStatus())) {
                pending++;
                qtyPending += q;
            } else if ("preparing".equals(v.getStatus())) {
                preparing++;
                qtyPreparing += q;
            } else if ("done".equals(v.getStatus())) {
                done++;
                qtyDone += q;
            }
        }
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("total", list.size());
        m.put("pending", pending);
        m.put("preparing", preparing);
        m.put("done", done);
        m.put("qtyPending", qtyPending);
        m.put("qtyPreparing", qtyPreparing);
        m.put("qtyDone", qtyDone);
        return m;
    }

    private List<PrepareOrderVO> filterByFocus(List<PrepareOrderVO> list, String focus) {
        if (!StringUtils.hasText(focus)) return list;
        return list.stream().filter(x -> focus.equals(x.getFocus())).collect(Collectors.toList());
    }

    private PrepareOrderVO toOrderVo(ClinicPrepareOrder row, LocalDate today) {
        PrepareOrderVO vo = new PrepareOrderVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setCampus(row.getCampus());
        vo.setExecDate(row.getExecDate());
        vo.setExecMeal(row.getExecMeal());
        vo.setProductName(row.getProductName());
        vo.setFormType(row.getFormType());
        vo.setVolumeText(row.getVolumeText());
        vo.setHospNo(row.getHospNo());
        vo.setPatientName(row.getPatientName());
        vo.setSex(row.getSex());
        vo.setAgeYears(row.getAgeYears());
        vo.setDeptName(row.getDeptName());
        vo.setWardName(row.getWardName());
        vo.setBedNo(row.getBedNo());
        vo.setStatus(row.getStatus());
        vo.setQty(row.getQty());
        vo.setUnit(row.getUnit());
        vo.setWorkOrderId(row.getWorkOrderId());
        vo.setFocus(calcFocus(row.getExecDate(), row.getStatus(), today));
        return vo;
    }

    private String calcFocus(LocalDate execDate, String status, LocalDate today) {
        if (execDate == null) return "";
        if (execDate.equals(today)) return "today";
        if (execDate.equals(today.plusDays(1))) return "tomorrow";
        if (execDate.isBefore(today) && !"done".equals(status)) return "overdue";
        return "";
    }

    private PrepareWorkOrderVO toWoVo(ClinicPrepareWorkOrder wo, boolean withItems) {
        PrepareWorkOrderVO vo = new PrepareWorkOrderVO();
        vo.setId(wo.getId());
        vo.setWoNo(wo.getWoNo());
        vo.setStatus(wo.getStatus());
        vo.setCreatorName(wo.getCreatorName());
        vo.setExecDateFrom(wo.getExecDateFrom());
        vo.setExecDateTo(wo.getExecDateTo());
        vo.setOrderCount(wo.getOrderCount());
        vo.setQtyTotal(wo.getQtyTotal());
        vo.setHasException(wo.getHasException());
        vo.setCreatedAt(wo.getCreatedAt());
        if (withItems) {
            List<ClinicPrepareWoItem> items = itemMapper.selectList(new LambdaQueryWrapper<ClinicPrepareWoItem>()
                    .eq(ClinicPrepareWoItem::getWorkOrderId, wo.getId())
                    .orderByAsc(ClinicPrepareWoItem::getProductName)
                    .orderByAsc(ClinicPrepareWoItem::getPatientName));
            for (ClinicPrepareWoItem item : items) {
                vo.getItems().add(toItemVo(item));
            }
        }
        return vo;
    }

    private PrepareWoItemVO toItemVo(ClinicPrepareWoItem item) {
        PrepareWoItemVO vo = new PrepareWoItemVO();
        vo.setId(item.getId());
        vo.setPrepareOrderId(item.getPrepareOrderId());
        vo.setProductName(item.getProductName());
        vo.setFormType(item.getFormType());
        vo.setVolumeText(item.getVolumeText());
        String form = item.getFormType() == null ? "" : item.getFormType();
        String vol = item.getVolumeText() == null ? "" : item.getVolumeText();
        vo.setProductKey(item.getProductName() + "|" + form + "|" + vol);
        vo.setProductLabel(item.getProductName() + " · " + form + (StringUtils.hasText(vol) ? " · " + vol : ""));
        vo.setExecDate(item.getExecDate());
        vo.setExecMeal(item.getExecMeal());
        vo.setHospNo(item.getHospNo());
        vo.setPatientName(item.getPatientName());
        vo.setSex(item.getSex());
        vo.setAgeYears(item.getAgeYears());
        vo.setDeptName(item.getDeptName());
        vo.setWardName(item.getWardName());
        vo.setBedNo(item.getBedNo());
        vo.setQty(item.getQty());
        vo.setUnit(item.getUnit());
        vo.setLineStatus(item.getLineStatus());
        vo.setExceptionNote(item.getExceptionNote());
        return vo;
    }
}
