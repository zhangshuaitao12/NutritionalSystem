package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
public class TherapyTemplateVO {
    private String id;
    private String scope;
    private String orderCategory;
    private String category;
    private String name;
    private String desc;
    private Integer dayCount;
    private List<Map<String, Object>> items;
    private List<Map<String, Object>> days;
    private LocalDateTime createdAt;
}