package com.nutrition.clinic.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class BodyMeasureVO {
    private String id;
    private LocalDateTime measureTime;
    private BigDecimal heightCm;
    private BigDecimal weightKg;
    private BigDecimal bmi;
    private String remark;
    private String operatorName;
}
