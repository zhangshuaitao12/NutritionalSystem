package com.nutrition.clinic.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import java.io.InputStream;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class MonitorFieldStore {

    private final ObjectMapper objectMapper;
    private List<Map<String, Object>> tree = Collections.emptyList();
    private List<String> defaultPanelIds = Collections.emptyList();

    public MonitorFieldStore(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    public void load() throws Exception {
        ClassPathResource resource = new ClassPathResource("monitor/monitor-fields.json");
        if (!resource.exists()) {
            return;
        }
        InputStream in = resource.getInputStream();
        try {
            Map<String, Object> root = objectMapper.readValue(in, new TypeReference<Map<String, Object>>() {});
            if (root == null) {
                return;
            }
            Object t = root.get("tree");
            if (t instanceof List) {
                tree = (List<Map<String, Object>>) t;
            }
            Object d = root.get("defaultPanelIds");
            if (d instanceof List) {
                defaultPanelIds = (List<String>) d;
            }
        } finally {
            in.close();
        }
    }

    public List<Map<String, Object>> tree() {
        return tree;
    }

    public List<String> defaultPanelIds() {
        return defaultPanelIds;
    }
}