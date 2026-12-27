package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.scale.ScaleDefinitionDTO;
import com.nutrition.clinic.entity.ScaleTemplate;
import com.nutrition.clinic.mapper.ScaleTemplateMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ScaleService {

    private final ScaleTemplateMapper scaleTemplateMapper;
    private final ScaleDefinitionStore definitionStore;

    public ScaleService(ScaleTemplateMapper scaleTemplateMapper, ScaleDefinitionStore definitionStore) {
        this.scaleTemplateMapper = scaleTemplateMapper;
        this.definitionStore = definitionStore;
    }

    public List<Map<String, Object>> listCatalog(String bizType) {
        String type = StringUtils.hasText(bizType) ? bizType.trim() : "screening";
        Map<String, ScaleTemplate> dbByCode = new HashMap<String, ScaleTemplate>();
        List<ScaleTemplate> rows = scaleTemplateMapper.selectList(new LambdaQueryWrapper<ScaleTemplate>()
                .eq(ScaleTemplate::getBizType, type)
                .eq(ScaleTemplate::getEnabled, true));
        for (ScaleTemplate row : rows) {
            dbByCode.put(row.getCode(), row);
        }
        List<Map<String, Object>> list = new ArrayList<Map<String, Object>>();
        for (ScaleDefinitionDTO def : definitionStore.all()) {
            if (def.getBizType() == null || !type.equals(def.getBizType())) {
                continue;
            }
            ScaleTemplate row = dbByCode.get(def.getCode());
            if (row != null && row.getEnabled() != null && !row.getEnabled()) {
                continue;
            }
            if (row != null) {
                list.add(toCatalogItem(row.getCode(), row.getName(), row.getFullName(), row.getCategory(),
                        row.getVersion(), row.getRefSource(), row.getDescription(), row.getNeedAnthropometry(),
                        row.getContentTier(), row.getScoreUnit()));
            } else {
                list.add(toCatalogItem(def.getCode(), def.getName(), def.getFullName(), def.getCategory(),
                        def.getVersion(), def.getRefSource(), def.getDescription(), def.getNeedAnthropometry(),
                        "prod", def.getScoreUnit()));
            }
        }
        list.sort((a, b) -> String.valueOf(a.get("code")).compareTo(String.valueOf(b.get("code"))));
        return list;
    }

    public ScaleDefinitionDTO getDefinition(String code) {
        if (!StringUtils.hasText(code)) {
            throw new BusinessException(400, "量表编码不能为空");
        }
        return definitionStore.require(code.trim());
    }

    private Map<String, Object> toCatalogItem(String code, String name, String fullName, String category,
                                             String version, String refSource, String description,
                                             Boolean needAnthropometry, String contentTier, String scoreUnit) {
        Map<String, Object> item = new HashMap<String, Object>();
        item.put("code", code);
        item.put("name", name);
        item.put("fullName", fullName);
        item.put("category", category);
        item.put("version", version);
        item.put("refSource", refSource);
        item.put("description", description);
        item.put("needAnthropometry", needAnthropometry);
        item.put("contentTier", contentTier);
        item.put("scoreUnit", scoreUnit);
        return item;
    }
}
