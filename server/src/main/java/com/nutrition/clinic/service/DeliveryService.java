package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.DeliveryOrderVO;
import com.nutrition.clinic.dto.DeliveryWoItemVO;
import com.nutrition.clinic.dto.DeliveryWorkOrderVO;
import com.nutrition.clinic.entity.ClinicDeliveryOrder;
import com.nutrition.clinic.entity.ClinicDeliveryWoItem;
import com.nutrition.clinic.entity.ClinicDeliveryWorkOrder;
import com.nutrition.clinic.mapper.ClinicDeliveryOrderMapper;
import com.nutrition.clinic.mapper.ClinicDeliveryWoItemMapper;
import com.nutrition.clinic.mapper.ClinicDeliveryWorkOrderMapper;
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
public class DeliveryService {

    private final ClinicDeliveryOrderMapper orderMapper;
    private final ClinicDeliveryWorkOrderMapper workOrderMapper;
    private final ClinicDeliveryWoItemMapper itemMapper;

    public DeliveryService(ClinicDeliveryOrderMapper orderMapper,
                           ClinicDeliveryWorkOrderMapper workOrderMapper,
                           ClinicDeliveryWoItemMapper itemMapper) {
        this.orderMapper = orderMapper;
        this.workOrderMapper = workOrderMapper;
        this.itemMapper = itemMapper;
    }

    public Map<String, Object> listOrders(String execFrom, String execTo, String deptName, String wardName,
                                         String name, String hospNo, String product, String orderType,
                                         String status) {
        LambdaQueryWrapper<ClinicDeliveryOrder> q = new LambdaQueryWrapper<ClinicDeliveryOrder>()
                .orderByAsc(ClinicDeliveryOrder::getExecDate)
                .orderByAsc(ClinicDeliveryOrder::getDeliverTime)
                .orderByAsc(ClinicDeliveryOrder::getId);

        LocalDate today = LocalDate.now();
        LocalDate from = StringUtils.hasText(execFrom) ? LocalDate.parse(execFrom.trim()) : today.minusDays(1);
        LocalDate to = StringUtils.hasText(execTo) ? LocalDate.parse(execTo.trim()) : today;
        q.ge(ClinicDeliveryOrder::getExecDate, from).le(ClinicDeliveryOrder::getExecDate, to);

        if (StringUtils.hasText(deptName)) q.eq(ClinicDeliveryOrder::getDeptName, deptName.trim());
        if (StringUtils.hasText(wardName)) q.eq(ClinicDeliveryOrder::getWardName, wardName.trim());
        if (StringUtils.hasText(name)) q.like(ClinicDeliveryOrder::getPatientName, name.trim());
        if (StringUtils.hasText(hospNo)) q.like(ClinicDeliveryOrder::getHospNo, hospNo.trim());
        if (StringUtils.hasText(product)) q.like(ClinicDeliveryOrder::getProductName, product.trim());
        if (StringUtils.hasText(orderType)) q.eq(ClinicDeliveryOrder::getOrderType, orderType.trim());

        List<ClinicDeliveryOrder> rows = orderMapper.selectList(q);
        List<DeliveryOrderVO> all = new ArrayList<DeliveryOrderVO>();
        for (ClinicDeliveryOrder row : rows) {
            all.add(toVo(row));
        }

        Map<String, Object> stats = statsOf(all);
        List<DeliveryOrderVO> list = all;
        if (StringUtils.hasText(status)) {
            list = all.stream().filter(x -> status.equals(x.getStatus())).collect(Collectors.toList());
        }

        Map<String, Object> result = new LinkedHashMap<String, Object>();
        result.put("list", list);
        result.put("stats", stats);
        return result;
    }

    @Transactional
    public Map<String, Object> confirmOrders(List<String> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new BusinessException(400, "请先勾选订单");
        }
        int updated = 0;
        for (String id : ids) {
            ClinicDeliveryOrder o = orderMapper.selectById(id);
            if (o == null) continue;
            if (StringUtils.hasText(o.getWorkOrderId())) {
                throw new BusinessException(400, "已挂配送工单的订单请到「配送工单」执行确定");
            }
            if ("pending".equals(o.getStatus())) {
                o.setStatus("delivering");
                orderMapper.updateById(o);
                updated++;
            } else if ("delivering".equals(o.getStatus())) {
                o.setStatus("done");
                orderMapper.updateById(o);
                updated++;
            }
        }
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("updated", updated);
        return m;
    }

    @Transactional
    public DeliveryWorkOrderVO createWorkOrder(List<String> ids, HttpServletRequest request) {
        if (ids == null || ids.isEmpty()) {
            throw new BusinessException(400, "请先勾选订单");
        }
        List<ClinicDeliveryOrder> orders = orderMapper.selectBatchIds(ids);
        if (orders.size() != ids.size()) {
            throw new BusinessException(404, "部分订单不存在");
        }
        for (ClinicDeliveryOrder o : orders) {
            if ("done".equals(o.getStatus())) {
                throw new BusinessException(400, "已配送订单不可创建工单");
            }
            if (StringUtils.hasText(o.getWorkOrderId())) {
                throw new BusinessException(400, "订单已挂配送工单");
            }
        }
        String creator = (String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME);
        String id = UUID.randomUUID().toString().replace("-", "");
        String woNo = "PS" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE)
                + String.format("%03d", (int) (Math.random() * 900 + 100));

        LocalDate min = null;
        LocalDate max = null;
        int qtyTotal = 0;
        for (ClinicDeliveryOrder o : orders) {
            if (min == null || o.getExecDate().isBefore(min)) min = o.getExecDate();
            if (max == null || o.getExecDate().isAfter(max)) max = o.getExecDate();
            qtyTotal += o.getQty() == null ? 0 : o.getQty();
        }

        ClinicDeliveryWorkOrder wo = new ClinicDeliveryWorkOrder();
        wo.setId(id);
        wo.setWoNo(woNo);
        wo.setStatus("delivering");
        wo.setCreatorName(StringUtils.hasText(creator) ? creator : "配送员");
        wo.setExecDateFrom(min);
        wo.setExecDateTo(max);
        wo.setOrderCount(orders.size());
        wo.setQtyTotal(qtyTotal);
        wo.setHasException(false);
        wo.setCreatedAt(LocalDateTime.now());
        workOrderMapper.insert(wo);

        for (ClinicDeliveryOrder o : orders) {
            ClinicDeliveryWoItem item = new ClinicDeliveryWoItem();
            item.setId(UUID.randomUUID().toString().replace("-", ""));
            item.setWorkOrderId(id);
            item.setDeliveryOrderId(o.getId());
            item.setOrderType(o.getOrderType());
            item.setProductName(o.getProductName());
            item.setFormType(o.getFormType());
            item.setVolumeText(o.getVolumeText());
            item.setExecDate(o.getExecDate());
            item.setDeliverReq(o.getDeliverReq());
            item.setDeliverTime(o.getDeliverTime());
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

            o.setStatus("delivering");
            o.setWorkOrderId(id);
            orderMapper.updateById(o);
        }
        return getWorkOrder(id);
    }

    public Map<String, Object> listWorkOrders(String createdFrom, String createdTo, String execFrom, String execTo,
                                             String woNo, String creator, String status) {
        LambdaQueryWrapper<ClinicDeliveryWorkOrder> q = new LambdaQueryWrapper<ClinicDeliveryWorkOrder>()
                .orderByDesc(ClinicDeliveryWorkOrder::getCreatedAt);
        if (StringUtils.hasText(createdFrom)) {
            q.ge(ClinicDeliveryWorkOrder::getCreatedAt, LocalDate.parse(createdFrom.trim()).atStartOfDay());
        }
        if (StringUtils.hasText(createdTo)) {
            q.le(ClinicDeliveryWorkOrder::getCreatedAt, LocalDate.parse(createdTo.trim()).atTime(23, 59, 59));
        }
        if (StringUtils.hasText(execFrom)) {
            q.ge(ClinicDeliveryWorkOrder::getExecDateFrom, LocalDate.parse(execFrom.trim()));
        }
        if (StringUtils.hasText(execTo)) {
            q.le(ClinicDeliveryWorkOrder::getExecDateTo, LocalDate.parse(execTo.trim()));
        }
        if (StringUtils.hasText(woNo)) q.like(ClinicDeliveryWorkOrder::getWoNo, woNo.trim());
        if (StringUtils.hasText(creator)) q.like(ClinicDeliveryWorkOrder::getCreatorName, creator.trim());
        if (StringUtils.hasText(status)) q.eq(ClinicDeliveryWorkOrder::getStatus, status.trim());

        List<ClinicDeliveryWorkOrder> rows = workOrderMapper.selectList(q);
        List<DeliveryWorkOrderVO> list = new ArrayList<DeliveryWorkOrderVO>();
        for (ClinicDeliveryWorkOrder row : rows) {
            list.add(toWoVo(row, false));
        }

        long delivering = workOrderMapper.selectCount(new LambdaQueryWrapper<ClinicDeliveryWorkOrder>()
                .eq(ClinicDeliveryWorkOrder::getStatus, "delivering"));
        long done = workOrderMapper.selectCount(new LambdaQueryWrapper<ClinicDeliveryWorkOrder>()
                .eq(ClinicDeliveryWorkOrder::getStatus, "done"));

        Map<String, Object> stats = new LinkedHashMap<String, Object>();
        stats.put("total", (int) (delivering + done));
        stats.put("delivering", (int) delivering);
        stats.put("done", (int) done);

        Map<String, Object> result = new LinkedHashMap<String, Object>();
        result.put("list", list);
        result.put("stats", stats);
        return result;
    }

    public DeliveryWorkOrderVO getWorkOrder(String id) {
        ClinicDeliveryWorkOrder wo = workOrderMapper.selectById(id);
        if (wo == null) {
            throw new BusinessException(404, "配送工单不存在");
        }
        return toWoVo(wo, true);
    }

    @Transactional
    public DeliveryWorkOrderVO confirmWorkOrder(String id) {
        ClinicDeliveryWorkOrder wo = workOrderMapper.selectById(id);
        if (wo == null) {
            throw new BusinessException(404, "配送工单不存在");
        }
        if (!"delivering".equals(wo.getStatus())) {
            throw new BusinessException(400, "仅配送中工单可执行确定");
        }
        List<ClinicDeliveryWoItem> items = itemMapper.selectList(new LambdaQueryWrapper<ClinicDeliveryWoItem>()
                .eq(ClinicDeliveryWoItem::getWorkOrderId, id));
        for (ClinicDeliveryWoItem item : items) {
            if ("exception".equals(item.getLineStatus())) {
                continue;
            }
            ClinicDeliveryOrder order = orderMapper.selectById(item.getDeliveryOrderId());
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
    public DeliveryWorkOrderVO markException(String itemId, String note) {
        ClinicDeliveryWoItem item = itemMapper.selectById(itemId);
        if (item == null) {
            throw new BusinessException(404, "工单明细不存在");
        }
        item.setLineStatus("exception");
        item.setExceptionNote(StringUtils.hasText(note) ? note.trim() : "异常");
        itemMapper.updateById(item);
        ClinicDeliveryWorkOrder wo = workOrderMapper.selectById(item.getWorkOrderId());
        if (wo != null) {
            wo.setHasException(true);
            workOrderMapper.updateById(wo);
        }
        return getWorkOrder(item.getWorkOrderId());
    }

    private Map<String, Object> statsOf(List<DeliveryOrderVO> list) {
        int pending = 0, delivering = 0, done = 0, qty = 0;
        for (DeliveryOrderVO v : list) {
            qty += v.getQty() == null ? 0 : v.getQty();
            if ("pending".equals(v.getStatus())) pending++;
            else if ("delivering".equals(v.getStatus())) delivering++;
            else if ("done".equals(v.getStatus())) done++;
        }
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("total", list.size());
        m.put("pending", pending);
        m.put("delivering", delivering);
        m.put("done", done);
        m.put("qty", qty);
        return m;
    }

    private DeliveryOrderVO toVo(ClinicDeliveryOrder row) {
        DeliveryOrderVO vo = new DeliveryOrderVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setOrderType(row.getOrderType());
        vo.setCampus(row.getCampus());
        vo.setExecDate(row.getExecDate());
        vo.setDeliverReq(row.getDeliverReq());
        vo.setDeliverTime(row.getDeliverTime());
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
        return vo;
    }

    private DeliveryWorkOrderVO toWoVo(ClinicDeliveryWorkOrder wo, boolean withItems) {
        DeliveryWorkOrderVO vo = new DeliveryWorkOrderVO();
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
            List<ClinicDeliveryWoItem> items = itemMapper.selectList(new LambdaQueryWrapper<ClinicDeliveryWoItem>()
                    .eq(ClinicDeliveryWoItem::getWorkOrderId, wo.getId())
                    .orderByAsc(ClinicDeliveryWoItem::getProductName)
                    .orderByAsc(ClinicDeliveryWoItem::getPatientName));
            for (ClinicDeliveryWoItem item : items) {
                vo.getItems().add(toItemVo(item));
            }
        }
        return vo;
    }

    private DeliveryWoItemVO toItemVo(ClinicDeliveryWoItem item) {
        DeliveryWoItemVO vo = new DeliveryWoItemVO();
        vo.setId(item.getId());
        vo.setDeliveryOrderId(item.getDeliveryOrderId());
        vo.setOrderType(item.getOrderType());
        vo.setProductName(item.getProductName());
        vo.setFormType(item.getFormType());
        vo.setVolumeText(item.getVolumeText());
        String form = item.getFormType() == null ? "" : item.getFormType();
        String vol = item.getVolumeText() == null ? "" : item.getVolumeText();
        vo.setProductKey(item.getProductName() + "|" + form + "|" + vol);
        vo.setProductLabel(item.getProductName()
                + (StringUtils.hasText(form) && !"-".equals(form) ? " · " + form : "")
                + (StringUtils.hasText(vol) && !"-".equals(vol) ? " · " + vol : ""));
        vo.setExecDate(item.getExecDate());
        vo.setDeliverReq(item.getDeliverReq());
        vo.setDeliverTime(item.getDeliverTime());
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
