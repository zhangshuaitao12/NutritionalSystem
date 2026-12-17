package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class RoundPlanVO {
    private String encounterId;
    private Boolean active;
    private String mode;
    private Integer intervalDays;
    private LocalDate nextDate;
    private String remark;
    private String summary;
}
