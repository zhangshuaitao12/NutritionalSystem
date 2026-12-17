package com.nutrition.clinic.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class UpdateEncounterProfileRequest {
    private BigDecimal heightCm;
    private BigDecimal weightKg;
    private String managerName;
    private List<String> tags;
}
