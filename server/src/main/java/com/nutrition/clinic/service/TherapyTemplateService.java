package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.SaveTherapyTemplateRequest;
import com.nutrition.clinic.dto.TherapyTemplateVO;
import com.nutrition.clinic.entity.ClinicTherapyTemplate;
import com.nutrition.clinic.mapper.ClinicTherapyTemplateMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class TherapyTemplateService {

    private final ClinicTherapyTemplateMapper templateMapper;
    private final ObjectMapper objectMapper;

    public TherapyTemplateService(ClinicTherapyTemplateMapper templateMapper, ObjectMapper objectMapper) {
        this.templateMapper = templateMapper;
        this.objectMapper = objectMapper;
    }

    public List<TherapyTemplateVO> listTemplates(String orderCategory, String scope, String userId) {
        List<TherapyTemplateVO> list = new ArrayList<TherapyTemplateVO>();
        if (!"personal".equals(scope)) {
            appendRows(list, queryRows(orderCategory, "public", null));
        }
        if (!"public".equals(scope)) {
            if (!StringUtils.hasText(userId)) {
                return list;
            }
            appendRows(list, queryRows(orderCategory, "personal", userId));
        }
        return list;
    }

    private void appendRows(List<TherapyTemplateVO> list, List<ClinicTherapyTemplate> rows) {
        for (ClinicTherapyTemplate row : rows) {
            list.add(toVo(row));
        }
    }

    private List<ClinicTherapyTemplate> queryRows(String orderCategory, String scope, String userId) {
        LambdaQueryWrapper<ClinicTherapyTemplate> q = new LambdaQueryWrapper<ClinicTherapyTemplate>()
                .eq(ClinicTherapyTemplate::getScope, scope)
                .orderByDesc(ClinicTherapyTemplate::getCreatedAt);
        if (StringUtils.hasText(userId)) {
            q.eq(ClinicTherapyTemplate::getOwnerUserId, userId);
        }
        if (StringUtils.hasText(orderCategory)) {
            String oc = orderCategory.trim();
            if ("肠内".equals(oc)) {
                q.in(ClinicTherapyTemplate::getOrderCategory, "肠内", "预包装", "配制");
            } else {
                q.eq(ClinicTherapyTemplate::getOrderCategory, oc);
            }
        }
        return templateMapper.selectList(q);
    }

    @Transactional
    public TherapyTemplateVO savePersonal(SaveTherapyTemplateRequest req, String userId) {
        if (!StringUtils.hasText(userId)) {
            throw new BusinessException(401, "请先登录");
        }
        String name = req.getName().trim();
        String oc = req.getOrderCategory().trim();
        long dup = templateMapper.selectCount(new LambdaQueryWrapper<ClinicTherapyTemplate>()
                .eq(ClinicTherapyTemplate::getScope, "personal")
                .eq(ClinicTherapyTemplate::getOwnerUserId, userId)
                .eq(ClinicTherapyTemplate::getOrderCategory, oc)
                .eq(ClinicTherapyTemplate::getName, name));
        if (dup > 0) {
            throw new BusinessException(400, "同分类下已存在同名模板");
        }
        Map<String, Object> payload = new LinkedHashMap<String, Object>();
        if (req.getItems() != null && !req.getItems().isEmpty()) {
            payload.put("items", req.getItems());
        }
        if (req.getDays() != null && !req.getDays().isEmpty()) {
            payload.put("days", req.getDays());
        }
        if (req.getDayCount() != null) {
            payload.put("dayCount", req.getDayCount());
        }
        if (payload.isEmpty()) {
            throw new BusinessException(400, "模板内容为空");
        }
        ClinicTherapyTemplate row = new ClinicTherapyTemplate();
        row.setId(UUID.randomUUID().toString().replace("-", ""));
        row.setScope("personal");
        row.setOwnerUserId(userId);
        row.setOrderCategory(oc);
        row.setCategory(StringUtils.hasText(req.getCategory()) ? req.getCategory().trim() : "个人常用");
        row.setName(name);
        row.setDescription(req.getDesc());
        try {
            row.setPayloadJson(objectMapper.writeValueAsString(payload));
        } catch (Exception e) {
            throw new BusinessException(500, "模板序列化失败");
        }
        row.setCreatedAt(LocalDateTime.now());
        templateMapper.insert(row);
        return toVo(row);
    }

    private TherapyTemplateVO toVo(ClinicTherapyTemplate row) {
        TherapyTemplateVO vo = new TherapyTemplateVO();
        vo.setId(row.getId());
        vo.setScope(row.getScope());
        vo.setOrderCategory(row.getOrderCategory());
        vo.setCategory(row.getCategory());
        vo.setName(row.getName());
        vo.setDesc(row.getDescription());
        vo.setCreatedAt(row.getCreatedAt());
        Map<String, Object> payload = parsePayload(row.getPayloadJson());
        if (payload.get("items") instanceof List) {
            vo.setItems((List<Map<String, Object>>) payload.get("items"));
        }
        if (payload.get("days") instanceof List) {
            vo.setDays((List<Map<String, Object>>) payload.get("days"));
        }
        if (payload.get("dayCount") instanceof Number) {
            vo.setDayCount(((Number) payload.get("dayCount")).intValue());
        } else if (vo.getDays() != null) {
            vo.setDayCount(vo.getDays().size());
        }
        return vo;
    }

    private Map<String, Object> parsePayload(String json) {
        if (!StringUtils.hasText(json)) {
            return new LinkedHashMap<String, Object>();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<Map<String, Object>>() {
            });
        } catch (Exception e) {
            return new LinkedHashMap<String, Object>();
        }
    }
}