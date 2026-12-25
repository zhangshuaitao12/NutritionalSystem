package com.nutrition.clinic.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@Data
public class ClinicSettingVO {
    private String id;
    private String encounterId;
    private BigDecimal energyKcal;
    private BigDecimal proteinG;
    private BigDecimal fatG;
    private BigDecimal carbG;
    private String formula;
    private String weightMode;
    private Integer dietRatio;
    private Integer enteralRatio;
    private Integer parenteralRatio;
    private BigDecimal deviationPct;
    private String remark;
    private Map<String, Object> params;
    private Map<String, Object> targets;
    private String status;
    private String operatorName;
    private LocalDateTime createdAt;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
}