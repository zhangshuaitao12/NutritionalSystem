package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class LabCurvePointVO {
    private LocalDateTime reportTime;
    private String resultValue;
    private String unit;
    private String flag;
    private String reportId;
    private String reportTitle;
    private String refRange;
}