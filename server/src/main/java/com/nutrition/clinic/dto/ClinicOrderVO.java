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
    private String prep;
    private String orderDept;
    private String deliverMeal;
    private String contentSummary;
    private String usageSummary;
    private BigDecimal amount;
    private Boolean urgent;
    private Boolean signed;
    private String status;
    private List<Map<String, Object>> items;
    private Map<String, Object> nutrientSnapshot;
    private Map<String, Object> mealEnergy;
    private List<Map<String, Object>> dietPlan;
    private String operatorId;
    private String operatorName;
    private LocalDateTime orderedAt;
    private LocalDateTime stoppedAt;
    private List<Map<String, Object>> executions;
}
