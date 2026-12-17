package com.nutrition.clinic.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.scale.ScaleDefinitionDTO;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import java.io.InputStream;
import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class ScaleDefinitionStore {

    private final ObjectMapper objectMapper;
    private final Map<String, ScaleDefinitionDTO> byCode = new LinkedHashMap<String, ScaleDefinitionDTO>();

    public ScaleDefinitionStore(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    public void load() throws Exception {
        PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
        Resource[] resources = resolver.getResources("classpath:scales/*.json");
        for (Resource resource : resources) {
            InputStream in = resource.getInputStream();
            try {
                ScaleDefinitionDTO def = objectMapper.readValue(in, ScaleDefinitionDTO.class);
                if (def.getCode() != null) {
                    byCode.put(def.getCode(), def);
                }
            } finally {
                in.close();
            }
        }
    }

    public Collection<ScaleDefinitionDTO> all() {
        return Collections.unmodifiableCollection(byCode.values());
    }

    public ScaleDefinitionDTO require(String code) {
        ScaleDefinitionDTO def = byCode.get(code);
        if (def == null) {
            throw new BusinessException(404, "量表不存在：" + code);
        }
        return def;
    }
}
