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
import com.nutrition.clinic.entity.ClinicOrderExecution;
import com.nutrition.clinic.entity.ClinicProduct;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.mapper.ClinicNutritionSettingMapper;
import com.nutrition.clinic.mapper.ClinicOrderExecutionMapper;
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
    private final ClinicOrderExecutionMapper executionMapper;
    private final EncounterMapper encounterMapper;
    private final ObjectMapper objectMapper;

    public TherapyService(ClinicProductMapper productMapper,
                          ClinicNutritionSettingMapper settingMapper,
                          ClinicOrderMapper orderMapper,
                          ClinicOrderExecutionMapper executionMapper,
                          EncounterMapper encounterMapper,
                          ObjectMapper objectMapper) {
        this.productMapper = productMapper;
        this.settingMapper = settingMapper;
        this.orderMapper = orderMapper;
        this.executionMapper = executionMapper;
        this.encounterMapper = encounterMapper;
        this.objectMapper = objectMapper;
    }

    public List<Map<String, Object>> listProducts(String category, String keyword) {
        LambdaQueryWrapper<ClinicProduct> q = productQuery(category, keyword, false, null);
        List<ClinicProduct> rows = productMapper.selectList(q);
        List<Map<String, Object>> list = new ArrayList<Map<String, Object>>();
        for (ClinicProduct p : rows) {
            list.add(toProductMap(p));
        }
        return list;
    }

    /**
     * 开嘱库存检索：有库存、分页、肠内含预包装/配制（§5.4）
     */
    public Map<String, Object> searchInventory(String category, String keyword, Integer limit, Integer offset,
                                                String subCategory) {
        int lim = limit == null || limit < 1 ? 40 : Math.min(limit, 40);
        int off = offset == null || offset < 0 ? 0 : offset;
        LambdaQueryWrapper<ClinicProduct> q = productQuery(category, keyword, true, subCategory);
        long total = productMapper.selectCount(q);
        q.last("LIMIT " + lim + " OFFSET " + off);
        List<ClinicProduct> rows = productMapper.selectList(q);
        List<Map<String, Object>> items = new ArrayList<Map<String, Object>>();
        for (ClinicProduct p : rows) {
            items.add(toProductMap(p));
        }
        Map<String, Object> out = new LinkedHashMap<String, Object>();
        out.put("total", total);
        out.put("items", items);
        out.put("limit", lim);
        out.put("offset", off);
        out.put("hasMore", off + items.size() < total);
        return out;
    }

    private LambdaQueryWrapper<ClinicProduct> productQuery(String category, String keyword, boolean inStockOnly,
                                                           String subCategory) {
        LambdaQueryWrapper<ClinicProduct> q = new LambdaQueryWrapper<ClinicProduct>()
                .eq(ClinicProduct::getEnabled, true)
                .orderByAsc(ClinicProduct::getSortNo);
        applyProductCategoryFilter(q, category, subCategory);
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            q.and(w -> w.like(ClinicProduct::getName, kw).or().like(ClinicProduct::getCode, kw));
        }
        if (inStockOnly) {
            q.gt(ClinicProduct::getStockQty, 0);
        }
        return q;
    }

    private void applyProductCategoryFilter(LambdaQueryWrapper<ClinicProduct> q, String category, String subCategory) {
        if (StringUtils.hasText(subCategory)) {
            String sub = subCategory.trim();
            if ("预包装".equals(sub) || "配制".equals(sub) || "肠内".equals(sub)) {
                q.eq(ClinicProduct::getCategory, sub);
                return;
            }
        }
        if (!StringUtils.hasText(category) || "全部".equals(category.trim())) {
            return;
        }
        String cat = category.trim();
        if ("肠内".equals(cat)) {
            q.in(ClinicProduct::getCategory, java.util.Arrays.asList("肠内", "预包装", "配制"));
        } else {
            q.eq(ClinicProduct::getCategory, cat);
        }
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
        LocalDateTime now = LocalDateTime.now();
        for (ClinicNutritionSetting old : actives) {
            old.setStatus("stopped");
            old.setEndAt(now);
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
        row.setFormula(StringUtils.hasText(req.getFormula()) ? req.getFormula().trim() : "BEE");
        row.setWeightMode(StringUtils.hasText(req.getWeightMode()) ? req.getWeightMode().trim() : "actual");
        row.setDietRatio(req.getDietRatio() != null ? req.getDietRatio() : 0);
        row.setEnteralRatio(req.getEnteralRatio() != null ? req.getEnteralRatio() : 100);
        row.setParenteralRatio(req.getParenteralRatio() != null ? req.getParenteralRatio() : 0);
        row.setDeviationPct(req.getDeviationPct() != null ? req.getDeviationPct() : new BigDecimal("10"));
        row.setRemark(req.getRemark());
        try {
            if (req.getParams() != null && !req.getParams().isEmpty()) {
                row.setParamsJson(objectMapper.writeValueAsString(req.getParams()));
            }
            if (req.getTargets() != null && !req.getTargets().isEmpty()) {
                row.setTargetsJson(objectMapper.writeValueAsString(req.getTargets()));
            }
        } catch (Exception e) {
            throw new BusinessException(500, "设定参数序列化失败");
        }
        row.setStatus("active");
        row.setOperatorId((String) request.getAttribute(AuthInterceptor.ATTR_USER_ID));
        row.setOperatorName((String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME));
        row.setCreatedAt(now);
        row.setStartAt(now);
        settingMapper.insert(row);
        return toSettingVo(row);
    }

    @Transactional
    public ClinicSettingVO stopSetting(String id) {
        ClinicNutritionSetting row = settingMapper.selectById(id);
        if (row == null) throw new BusinessException(404, "设定不存在");
        if (!"active".equals(row.getStatus())) {
            throw new BusinessException(400, "仅生效中设定可停止");
        }
        row.setStatus("stopped");
        row.setEndAt(LocalDateTime.now());
        settingMapper.updateById(row);
        return toSettingVo(row);
    }

    @Transactional
    public ClinicSettingVO voidSetting(String id) {
        ClinicNutritionSetting row = settingMapper.selectById(id);
        if (row == null) throw new BusinessException(404, "设定不存在");
        if ("void".equals(row.getStatus())) {
            throw new BusinessException(400, "设定已作废");
        }
        row.setStatus("void");
        if (row.getEndAt() == null) {
            row.setEndAt(LocalDateTime.now());
        }
        settingMapper.updateById(row);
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
            String c = category.trim();
            if ("肠内".equals(c)) {
                q.in(ClinicOrder::getCategory, java.util.Arrays.asList("肠内", "预包装", "配制"));
            } else {
                q.eq(ClinicOrder::getCategory, c);
            }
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
            if (item.getAvailableDays() != null) {
                m.put("availableDays", item.getAvailableDays());
            }
            if (StringUtils.hasText(item.getDensity())) {
                m.put("density", item.getDensity());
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

        boolean signed = Boolean.TRUE.equals(req.getSigned());
        String status = signed ? "active" : "draft";

        ClinicOrder row = null;
        if (StringUtils.hasText(req.getOrderId())) {
            row = orderMapper.selectById(req.getOrderId().trim());
            if (row == null) {
                throw new BusinessException(404, "医嘱不存在");
            }
            if (!encounterId.equals(row.getEncounterId())) {
                throw new BusinessException(400, "医嘱与就诊不匹配");
            }
            if (!"draft".equals(row.getStatus())) {
                throw new BusinessException(400, "仅暂存医嘱可续编");
            }
        }

        if (row == null) {
            row = new ClinicOrder();
            row.setId(UUID.randomUUID().toString().replace("-", ""));
            row.setEncounterId(encounterId);
            row.setPatientId(encounter.getPatientId());
            row.setCreatedAt(LocalDateTime.now());
            row.setOrderedAt(LocalDateTime.now());
        }

        row.setOrderType(StringUtils.hasText(req.getOrderType()) ? req.getOrderType() : "临嘱");
        String category = StringUtils.hasText(req.getCategory()) ? req.getCategory() : "肠内";
        row.setCategory(category);
        if (isEnteralCategory(category)) {
            row.setPrep(StringUtils.hasText(req.getPrep()) ? req.getPrep().trim() : "液");
        } else {
            row.setPrep("-");
        }
        row.setOrderDept(StringUtils.hasText(req.getOrderDept()) ? req.getOrderDept().trim() : "营养科");
        row.setDeliverMeal(StringUtils.hasText(req.getDeliverMeal()) ? req.getDeliverMeal().trim() : "早餐");
        row.setContentSummary(content.toString());
        row.setUsageSummary(usage.toString());
        row.setAmount(amount);
        row.setUrgent(Boolean.TRUE.equals(req.getUrgent()));
        row.setSigned(signed);
        row.setStatus(status);
        try {
            row.setItemsJson(objectMapper.writeValueAsString(itemMaps));
            row.setNutrientSnapshotJson(toJsonOrNull(req.getNutrientSnapshot()));
            row.setMealEnergyJson(toJsonOrNull(req.getMealEnergy()));
            if (req.getDietPlan() != null && !req.getDietPlan().isEmpty()) {
                row.setDietPlanJson(objectMapper.writeValueAsString(req.getDietPlan()));
            } else {
                row.setDietPlanJson(null);
            }
        } catch (Exception e) {
            throw new BusinessException(500, "医嘱明细序列化失败");
        }
        row.setOperatorId((String) request.getAttribute(AuthInterceptor.ATTR_USER_ID));
        row.setOperatorName((String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME));
        if (row.getOrderedAt() == null) {
            row.setOrderedAt(LocalDateTime.now());
        }

        if (StringUtils.hasText(req.getOrderId())) {
            orderMapper.updateById(row);
        } else {
            orderMapper.insert(row);
        }

        encounter.setTreatSummary(row.getCategory() + row.getOrderType() + " · " + row.getContentSummary());
        encounterMapper.updateById(encounter);
        rebuildOrderExecutions(row, itemMaps);
        return toOrderVo(row);
    }

    @Transactional
    public ClinicOrderVO signOrder(String id) {
        ClinicOrder row = orderMapper.selectById(id);
        if (row == null) throw new BusinessException(404, "医嘱不存在");
        if ("void".equals(row.getStatus()) || "stopped".equals(row.getStatus())) {
            throw new BusinessException(400, "当前状态不可签名");
        }
        if ("draft".equals(row.getStatus())) {
            throw new BusinessException(400, "暂存医嘱请在开嘱页签名并提交");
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
        m.put("code", p.getCode() != null ? p.getCode() : p.getId());
        m.put("name", p.getName());
        m.put("category", p.getCategory());
        m.put("unit", p.getUnit());
        m.put("price", p.getPrice());
        m.put("stockQty", p.getStockQty());
        m.put("usageText", p.getUsageText());
        m.put("dose", p.getDose());
        m.put("doseUnit", p.getDoseUnit());
        m.put("freq", p.getFreq());
        m.put("liquid", p.getLiquid());
        m.put("density", p.getDensity());
        m.put("packContent", p.getPackContent());
        m.put("riskTags", p.getRiskTags());
        m.put("ingredientsText", p.getIngredientsText());
        m.put("energyKcal", p.getEnergyKcal());
        m.put("proteinG", p.getProteinG());
        m.put("fatG", p.getFatG());
        m.put("carbG", p.getCarbG());
        mergeDietMetaFields(m, p.getDietMetaJson());
        return m;
    }

  /** 将 diet_meta_json 展平到商品 Map，供前端高级筛选（对齐 1216 mock-therapy 菜品字段） */
    private void mergeDietMetaFields(Map<String, Object> m, String dietMetaJson) {
        Map<String, Object> meta = parseObjectMap(dietMetaJson);
        if (meta == null || meta.isEmpty()) {
            return;
        }
        String[] scalarKeys = { "dishCategory", "dishType", "taste", "cuisine", "dietType", "cookMethod" };
        for (String key : scalarKeys) {
            if (meta.get(key) != null) {
                m.put(key, meta.get(key));
            }
        }
        String[] arrayKeys = { "mealTags", "nutritionTraits", "dietCrowd" };
        for (String key : arrayKeys) {
            Object val = meta.get(key);
            if (val != null) {
                m.put(key, val);
            }
        }
    }

    private ClinicSettingVO toSettingVo(ClinicNutritionSetting row) {
        ClinicSettingVO vo = new ClinicSettingVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setEnergyKcal(row.getEnergyKcal());
        vo.setProteinG(row.getProteinG());
        vo.setFatG(row.getFatG());
        vo.setCarbG(row.getCarbG());
        vo.setFormula(row.getFormula());
        vo.setWeightMode(row.getWeightMode());
        vo.setDietRatio(row.getDietRatio());
        vo.setEnteralRatio(row.getEnteralRatio());
        vo.setParenteralRatio(row.getParenteralRatio());
        vo.setDeviationPct(row.getDeviationPct());
        vo.setRemark(row.getRemark());
        vo.setParams(parseObjectMap(row.getParamsJson()));
        vo.setTargets(parseObjectMap(row.getTargetsJson()));
        vo.setStatus(row.getStatus());
        vo.setOperatorName(row.getOperatorName());
        vo.setCreatedAt(row.getCreatedAt());
        vo.setStartAt(row.getStartAt() != null ? row.getStartAt() : row.getCreatedAt());
        vo.setEndAt(row.getEndAt());
        return vo;
    }

    private ClinicOrderVO toOrderVo(ClinicOrder row) {
        ClinicOrderVO vo = new ClinicOrderVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setOrderType(row.getOrderType());
        vo.setCategory(row.getCategory());
        vo.setPrep(row.getPrep());
        vo.setOrderDept(row.getOrderDept());
        vo.setDeliverMeal(row.getDeliverMeal());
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
        vo.setNutrientSnapshot(parseObjectMap(row.getNutrientSnapshotJson()));
        vo.setMealEnergy(parseObjectMap(row.getMealEnergyJson()));
        vo.setDietPlan(parseObjectList(row.getDietPlanJson()));
        vo.setExecutions(listExecutionsForOrder(row.getId()));
        return vo;
    }

    /**
     * 1216：新开/提交医嘱不写执行单（mock persistOrder 无 executions）；仅清空旧行，展示依赖种子或后续只读录入。
     */
    private void rebuildOrderExecutions(ClinicOrder row, List<Map<String, Object>> itemMaps) {
        if (row == null || !StringUtils.hasText(row.getId())) {
            return;
        }
        executionMapper.delete(new LambdaQueryWrapper<ClinicOrderExecution>()
                .eq(ClinicOrderExecution::getOrderId, row.getId()));
    }

    private List<Map<String, Object>> listExecutionsForOrder(String orderId) {
        if (!StringUtils.hasText(orderId)) {
            return Collections.emptyList();
        }
        List<ClinicOrderExecution> rows = executionMapper.selectList(new LambdaQueryWrapper<ClinicOrderExecution>()
                .eq(ClinicOrderExecution::getOrderId, orderId)
                .orderByAsc(ClinicOrderExecution::getLineNo));
        List<Map<String, Object>> list = new ArrayList<Map<String, Object>>();
        for (ClinicOrderExecution ex : rows) {
            Map<String, Object> m = new LinkedHashMap<String, Object>();
            m.put("execNo", ex.getExecNo());
            m.put("name", ex.getProductName());
            m.put("execAt", ex.getExecAt());
            m.put("step", ex.getStep());
            String unit = ex.getUnit() != null ? ex.getUnit() : "份";
            m.put("orderedQty", ex.getOrderedQty() + unit);
            m.put("chargedQty", ex.getChargedQty() + unit);
            m.put("preparedQty", ex.getPreparedQty() + unit);
            m.put("deliveredQty", ex.getDeliveredQty() + unit);
            m.put("refundApplyQty", ex.getRefundApplyQty() + unit);
            m.put("refundedQty", ex.getRefundedQty() + unit);
            list.add(m);
        }
        return list;
    }

    private String toJsonOrNull(Map<String, Object> map) throws Exception {
        if (map == null || map.isEmpty()) {
            return null;
        }
        return objectMapper.writeValueAsString(map);
    }

    private Map<String, Object> parseObjectMap(String json) {
        if (!StringUtils.hasText(json)) return null;
        try {
            return objectMapper.readValue(json, new TypeReference<Map<String, Object>>() {
            });
        } catch (Exception e) {
            return null;
        }
    }

    private List<Map<String, Object>> parseObjectList(String json) {
        if (!StringUtils.hasText(json)) return null;
        try {
            return objectMapper.readValue(json, new TypeReference<List<Map<String, Object>>>() {
            });
        } catch (Exception e) {
            return null;
        }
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

    private boolean isEnteralCategory(String category) {
        if (!StringUtils.hasText(category)) return true;
        String c = category.trim();
        return "肠内".equals(c) || "预包装".equals(c) || "配制".equals(c);
    }
}
