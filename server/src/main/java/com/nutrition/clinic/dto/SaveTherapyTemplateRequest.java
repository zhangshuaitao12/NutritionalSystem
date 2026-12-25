package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;

@Data
public class SaveTherapyTemplateRequest {
    @NotBlank
    private String name;
    @NotBlank
    private String orderCategory;
    private String category;
    private String desc;
    private List<Map<String, Object>> items;
    private List<Map<String, Object>> days;
    private Integer dayCount;
}