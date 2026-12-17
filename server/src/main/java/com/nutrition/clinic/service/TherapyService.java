package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.ClinicOrderVO;
import com.nutrition.clinic.dto.ClinicSettingVO;
import com.nutrition.clinic.dto.SubmitOrderRequest;
import com.nutrition.clinic.dto.SubmitSettingRequest;
import com.nutrition.clinic.entity.ClinicNutritionSetting;
import com.nutrition.clinic.entity.ClinicOrder;
import com.nutrition.clinic.entity.ClinicProduct;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.mapper.ClinicNutritionSettingMapper;
import com.nutrition.clinic.mapper.ClinicOrderMapper;
import com.nutrition.clinic.mapper.ClinicProductMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import javax.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class TherapyService {

    private final ClinicProductMapper productMapper;
    private final ClinicNutritionSettingMapper settingMapper;
    private final ClinicOrderMapper orderMapper;
    private final EncounterMapper encounterMapper;
    private final ObjectMapper objectMapper;

    public TherapyService(ClinicProductMapper productMapper,
                          ClinicNutritionSettingMapper settingMapper,
                          ClinicOrderMapper orderMapper,
                          EncounterMapper encounterMapper,
                          ObjectMapper objectMapper) {
        this.productMapper = productMapper;
        this.settingMapper = settingMapper;
        this.orderMapper = orderMapper;
        this.encounterMapper = encounterMapper;
        this.objectMapper = objectMapper;
    }

    public List<Map<String, Object>> listProducts(String category, String keyword) {
        LambdaQueryWrapper<ClinicProduct> q = new LambdaQueryWrapper<ClinicProduct>()
                .eq(ClinicProduct::getEnabled, true)
                .orderByAsc(ClinicProduct::getSortNo);
        if (StringUtils.hasText(category) && !"全部".equals(category.trim())) {
            q.eq(ClinicProduct::getCategory, category.trim());
        }
        if (StringUtils.hasText(keyword)) {
            q.like(ClinicProduct::getName, keyword.trim());
        }
        List<ClinicProduct> rows = productMapper.selectList(q);
        List<Map<String, Object>> list = new ArrayList<Map<String, Object>>();
        for (ClinicProduct p : rows) {
            list.add(toProductMap(p));
        }
        return list;
    }

    public ClinicSettingVO activeSetting(String encounterId) {
        ClinicNutritionSetting row = settingMapper.selectOne(new LambdaQueryWrapper<ClinicNutritionSetting>()
                .eq(ClinicNutritionSetting::getEncounterId, encounterId)
                .eq(ClinicNutritionSetting::getStatus, "active")
                .orderByDesc(ClinicNutritionSetting::getCreatedAt)
                .last("limit 1"));
        return row == null ? null : toSettingVo(row);
    }

    public List<ClinicSettingVO> listSettings(String encounterId) {
        List<ClinicNutritionSetting> rows = settingMapper.selectList(new LambdaQueryWrapper<ClinicNutritionSetting>()
                .eq(ClinicNutritionSetting::getEncounterId, encounterId)
                .orderByDesc(ClinicNutritionSetting::getCreatedAt));
        List<ClinicSettingVO> list = new ArrayList<ClinicSettingVO>();
        for (ClinicNutritionSetting row : rows) {
            list.add(toSettingVo(row));
        }
        return list;
    }

    @Transactional
    public ClinicSettingVO submitSetting(String encounterId, SubmitSettingRequest req, HttpServletRequest request) {
        Encounter encounter = requireEncounter(encounterId);
        // 旧设定失效
        List<ClinicNutritionSetting> actives = settingMapper.selectList(new LambdaQueryWrapper<ClinicNutritionSetting>()
                .eq(ClinicNutritionSetting::getEncounterId, encounterId)
                .eq(ClinicNutritionSetting::getStatus, "active"));
        for (ClinicNutritionSetting old : actives) {
            old.setStatus("history");
            settingMapper.updateById(old);
        }
        ClinicNutritionSetting row = new ClinicNutritionSetting();
        row.setId(UUID.randomUUID().toString().replace("-", ""));
        row.setEncounterId(encounterId);
        row.setPatientId(encounter.getPatientId());
        row.setEnergyKcal(req.getEnergyKcal());
        row.setProteinG(req.getProteinG());
        row.setFatG(req.getFatG());
        row.setCarbG(req.getCarbG());
        row.setRemark(req.getRemark());
        row.setStatus("active");
        row.setOperatorId((String) request.getAttribute(AuthInterceptor.ATTR_USER_ID));
        row.setOperatorName((String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME));
        row.setCreatedAt(LocalDateTime.now());
        settingMapper.insert(row);
        return toSettingVo(row);
    }

    public List<ClinicOrderVO> listOrders(String encounterId, String orderType, String category, String status) {
        LambdaQueryWrapper<ClinicOrder> q = new LambdaQueryWrapper<ClinicOrder>()
                .eq(ClinicOrder::getEncounterId, encounterId)
                .orderByDesc(ClinicOrder::getOrderedAt);
        if (StringUtils.hasText(orderType) && !"全部".equals(orderType) && !"all".equalsIgnoreCase(orderType)) {
            q.eq(ClinicOrder::getOrderType, orderType.trim());
        }
        if (StringUtils.hasText(category) && !"全部".equals(category) && !"all".equalsIgnoreCase(category)) {
            q.eq(ClinicOrder::getCategory, category.trim());
        }
        if (StringUtils.hasText(status) && !"全部".equals(status) && !"all".equalsIgnoreCase(status)) {
            q.eq(ClinicOrder::getStatus, status.trim());
        }
        List<ClinicOrder> rows = orderMapper.selectList(q);
        List<ClinicOrderVO> list = new ArrayList<ClinicOrderVO>();
        for (ClinicOrder row : rows) {
            list.add(toOrderVo(row));
        }
        return list;
    }

    public ClinicOrderVO getOrder(String id) {
        ClinicOrder row = orderMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "医嘱不存在");
        }
        return toOrderVo(row);
    }

    @Transactional
    public ClinicOrderVO submitOrder(String encounterId, SubmitOrderRequest req, HttpServletRequest request) {
        Encounter encounter = requireEncounter(encounterId);
        if (req.getItems() == null || req.getItems().isEmpty()) {
            throw new BusinessException(400, "请至少选择一个商品");
        }
        List<Map<String, Object>> itemMaps = new ArrayList<Map<String, Object>>();
        BigDecimal amount = BigDecimal.ZERO;
        StringBuilder content = new StringBuilder();
        StringBuilder usage = new StringBuilder();
        for (SubmitOrderRequest.OrderItemDTO item : req.getItems()) {
            ClinicProduct product = productMapper.selectById(item.getProductId());
            if (product == null || Boolean.FALSE.equals(product.getEnabled())) {
                throw new BusinessException(400, "商品不存在或已停用：" + item.getProductId());
            }
            int qty = item.getQty() == null || item.getQty() < 1 ? 1 : item.getQty();
            BigDecimal line = product.getPrice() == null ? BigDecimal.ZERO : product.getPrice().multiply(BigDecimal.valueOf(qty));
            amount = amount.add(line);
            String dose = StringUtils.hasText(item.getDose()) ? item.getDose() : product.getDose();
            String doseUnit = StringUtils.hasText(item.getDoseUnit()) ? item.getDoseUnit() : product.getDoseUnit();
            String freq = StringUtils.hasText(item.getFreq()) ? item.getFreq() : product.getFreq();
            String usageText = StringUtils.hasText(item.getUsageText()) ? item.getUsageText() : product.getUsageText();

            Map<String, Object> m = new LinkedHashMap<String, Object>();
            m.put("productId", product.getId());
            m.put("productName", product.getName());
            m.put("category", product.getCategory());
            m.put("unit", product.getUnit());
            m.put("price", product.getPrice());
            m.put("qty", qty);
            m.put("dose", dose);
            m.put("doseUnit", doseUnit);
            m.put("freq", freq);
            m.put("usageText", usageText);
            if (item.getDays() != null) {
                m.put("days", item.getDays());
            }
            if (StringUtils.hasText(item.getLiquid())) {
                m.put("liquid", item.getLiquid());
            }
            if (StringUtils.hasText(item.getLabel())) {
                m.put("label", item.getLabel());
            }
            if (item.getMeals() != null && !item.getMeals().isEmpty()) {
                m.put("meals", item.getMeals());
            }
            m.put("energyKcal", product.getEnergyKcal());
            m.put("proteinG", product.getProteinG());
            m.put("fatG", product.getFatG());
            m.put("carbG", product.getCarbG());
            m.put("lineAmount", line);
            itemMaps.add(m);

            if (content.length() > 0) content.append("、");
            content.append(product.getName());
            if (usage.length() > 0) usage.append("；");
            usage.append(product.getName()).append(" ").append(nullToEmpty(dose)).append(nullToEmpty(doseUnit))
                    .append(" ").append(nullToEmpty(freq));
            if (item.getMeals() != null && !item.getMeals().isEmpty()) {
                usage.append("（").append(String.join("/", item.getMeals())).append("）");
            }
        }

        ClinicOrder row = new ClinicOrder();
        row.setId(UUID.randomUUID().toString().replace("-", ""));
        row.setEncounterId(encounterId);
        row.setPatientId(encounter.getPatientId());
        row.setOrderType(StringUtils.hasText(req.getOrderType()) ? req.getOrderType() : "临嘱");
        row.setCategory(StringUtils.hasText(req.getCategory()) ? req.getCategory() : "肠内");
        row.setContentSummary(content.toString());
        row.setUsageSummary(usage.toString());
        row.setAmount(amount);
        row.setUrgent(Boolean.TRUE.equals(req.getUrgent()));
        row.setSigned(Boolean.TRUE.equals(req.getSigned()));
        row.setStatus("active");
        try {
            row.setItemsJson(objectMapper.writeValueAsString(itemMaps));
        } catch (Exception e) {
            throw new BusinessException(500, "医嘱明细序列化失败");
        }
        row.setOperatorId((String) request.getAttribute(AuthInterceptor.ATTR_USER_ID));
        row.setOperatorName((String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME));
        row.setOrderedAt(LocalDateTime.now());
        row.setCreatedAt(LocalDateTime.now());
        orderMapper.insert(row);

        encounter.setTreatSummary(row.getCategory() + row.getOrderType() + " · " + row.getContentSummary());
        encounterMapper.updateById(encounter);
        return toOrderVo(row);
    }

    @Transactional
    public ClinicOrderVO signOrder(String id) {
        ClinicOrder row = orderMapper.selectById(id);
        if (row == null) throw new BusinessException(404, "医嘱不存在");
        if ("void".equals(row.getStatus()) || "stopped".equals(row.getStatus())) {
            throw new BusinessException(400, "当前状态不可签名");
        }
        row.setSigned(true);
        orderMapper.updateById(row);
        return toOrderVo(row);
    }

    @Transactional
    public void voidOrder(String id) {
        ClinicOrder row = orderMapper.selectById(id);
        if (row == null) throw new BusinessException(404, "医嘱不存在");
        row.setStatus("void");
        orderMapper.updateById(row);
    }

    @Transactional
    public void stopOrder(String id) {
        ClinicOrder row = orderMapper.selectById(id);
        if (row == null) throw new BusinessException(404, "医嘱不存在");
        if ("void".equals(row.getStatus())) {
            throw new BusinessException(400, "已作废医嘱不可停止");
        }
        row.setStatus("stopped");
        row.setStoppedAt(LocalDateTime.now());
        orderMapper.updateById(row);
    }

    private Encounter requireEncounter(String encounterId) {
        Encounter encounter = encounterMapper.selectById(encounterId);
        if (encounter == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        return encounter;
    }

    private Map<String, Object> toProductMap(ClinicProduct p) {
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("id", p.getId());
        m.put("name", p.getName());
        m.put("category", p.getCategory());
        m.put("unit", p.getUnit());
        m.put("price", p.getPrice());
        m.put("usageText", p.getUsageText());
        m.put("dose", p.getDose());
        m.put("doseUnit", p.getDoseUnit());
        m.put("freq", p.getFreq());
        m.put("energyKcal", p.getEnergyKcal());
        m.put("proteinG", p.getProteinG());
        m.put("fatG", p.getFatG());
        m.put("carbG", p.getCarbG());
        return m;
    }

    private ClinicSettingVO toSettingVo(ClinicNutritionSetting row) {
        ClinicSettingVO vo = new ClinicSettingVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setEnergyKcal(row.getEnergyKcal());
        vo.setProteinG(row.getProteinG());
        vo.setFatG(row.getFatG());
        vo.setCarbG(row.getCarbG());
        vo.setRemark(row.getRemark());
        vo.setStatus(row.getStatus());
        vo.setOperatorName(row.getOperatorName());
        vo.setCreatedAt(row.getCreatedAt());
        return vo;
    }

    private ClinicOrderVO toOrderVo(ClinicOrder row) {
        ClinicOrderVO vo = new ClinicOrderVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setOrderType(row.getOrderType());
        vo.setCategory(row.getCategory());
        vo.setContentSummary(row.getContentSummary());
        vo.setUsageSummary(row.getUsageSummary());
        vo.setAmount(row.getAmount());
        vo.setUrgent(row.getUrgent());
        vo.setSigned(row.getSigned());
        vo.setStatus(row.getStatus());
        vo.setOperatorId(row.getOperatorId());
        vo.setOperatorName(row.getOperatorName());
        vo.setOrderedAt(row.getOrderedAt());
        vo.setStoppedAt(row.getStoppedAt());
        vo.setItems(parseItems(row.getItemsJson()));
        return vo;
    }

    private List<Map<String, Object>> parseItems(String json) {
        if (!StringUtils.hasText(json)) return Collections.emptyList();
        try {
            return objectMapper.readValue(json, new TypeReference<List<Map<String, Object>>>() {
            });
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private String nullToEmpty(String s) {
        return s == null ? "" : s;
    }
}
