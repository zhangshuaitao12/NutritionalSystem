package com.nutrition.clinic.dto;

import lombok.Data;

@Data
public class SaveRoundPlanRequest {
    private String mode;
    private Integer intervalDays;
    private String nextDate;
    private String remark;
}
