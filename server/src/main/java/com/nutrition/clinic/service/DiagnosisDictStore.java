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
public class DiagnosisDictStore {

    private final ObjectMapper objectMapper;
    private List<Map<String, Object>> dictRows = Collections.emptyList();
    private Map<String, String> suggestedBasisByCode = Collections.emptyMap();

    public DiagnosisDictStore(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    public void load() throws Exception {
        dictRows = readList("diagnosis/diagnosis-dict.json");
        suggestedBasisByCode = readMap("diagnosis/suggested-basis.json");
    }

    public List<Map<String, Object>> dictRows() {
        return dictRows;
    }

    public String suggestedBasis(String icdCode) {
        if (icdCode == null) {
            return null;
        }
        return suggestedBasisByCode.get(icdCode.trim());
    }

    private List<Map<String, Object>> readList(String path) throws Exception {
        ClassPathResource resource = new ClassPathResource(path);
        if (!resource.exists()) {
            return Collections.emptyList();
        }
        InputStream in = resource.getInputStream();
        try {
            return objectMapper.readValue(in, new TypeReference<List<Map<String, Object>>>() {});
        } finally {
            in.close();
        }
    }

    private Map<String, String> readMap(String path) throws Exception {
        ClassPathResource resource = new ClassPathResource(path);
        if (!resource.exists()) {
            return Collections.emptyMap();
        }
        InputStream in = resource.getInputStream();
        try {
            Map<String, String> raw = objectMapper.readValue(in, new TypeReference<Map<String, String>>() {});
            return raw == null ? Collections.emptyMap() : new LinkedHashMap<String, String>(raw);
        } finally {
            in.close();
        }
    }
}