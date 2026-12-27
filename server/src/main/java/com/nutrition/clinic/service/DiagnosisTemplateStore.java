package com.nutrition.clinic.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class DiagnosisTemplateStore {

    private final ObjectMapper objectMapper;
    private List<Map<String, Object>> templates = Collections.emptyList();

    public DiagnosisTemplateStore(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    public void load() throws Exception {
        templates = readList("diagnosis/diagnosis-templates.json");
    }

    public List<Map<String, Object>> templates() {
        return templates;
    }

    public List<Map<String, Object>> listPublic() {
        List<Map<String, Object>> out = new ArrayList<Map<String, Object>>();
        for (Map<String, Object> row : templates) {
            out.add(new LinkedHashMap<String, Object>(row));
        }
        return out;
    }

    private List<Map<String, Object>> readList(String path) throws Exception {
        ClassPathResource resource = new ClassPathResource(path);
        if (!resource.exists()) {
            return Collections.emptyList();
        }
        InputStream in = resource.getInputStream();
        try {
            List<Map<String, Object>> raw = objectMapper.readValue(in, new TypeReference<List<Map<String, Object>>>() {});
            return raw == null ? Collections.emptyList() : raw;
        } finally {
            in.close();
        }
    }
}