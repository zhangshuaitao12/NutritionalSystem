package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class EduRecordVO {
    private String id;
    private String encounterId;
    private String patientId;
    private String eduType;
    private String typeLabel;
    private String title;
    private String description;
    private String content;
    private String deptName;
    private String status;
    private String operatorName;
    private LocalDateTime eduTime;
}
