package com.nutrition.clinic.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class ClinicSettingVO {
    private String id;
    private String encounterId;
    private BigDecimal energyKcal;
    private BigDecimal proteinG;
    private BigDecimal fatG;
    private BigDecimal carbG;
    private String remark;
    private String status;
    private String operatorName;
    private LocalDateTime createdAt;
}
