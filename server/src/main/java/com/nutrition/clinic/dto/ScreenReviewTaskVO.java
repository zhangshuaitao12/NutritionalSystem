package com.nutrition.clinic.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class ScreenReviewTaskVO {
    private String id;
    private String encounterId;
    private String taskType;
    private String taskTypeLabel;
    private LocalDate dueDate;
    private String status;
    private String taskStatus;
    private Boolean overdue;
    private String lastScaleName;
    private BigDecimal lastScore;
    private String lastResult;
    private LocalDateTime lastScreenedAt;

    private String hospNo;
    private String patientName;
    private String sex;
    private Integer ageYears;
    private String deptName;
    private String wardName;
    private String bedNo;
}