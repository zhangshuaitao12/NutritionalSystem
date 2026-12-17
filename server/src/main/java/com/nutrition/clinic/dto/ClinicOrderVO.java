package com.nutrition.clinic.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
public class ClinicOrderVO {
    private String id;
    private String encounterId;
    private String orderType;
    private String category;
    private String contentSummary;
    private String usageSummary;
    private BigDecimal amount;
    private Boolean urgent;
    private Boolean signed;
    private String status;
    private List<Map<String, Object>> items;
    private String operatorId;
    private String operatorName;
    private LocalDateTime orderedAt;
    private LocalDateTime stoppedAt;
}
