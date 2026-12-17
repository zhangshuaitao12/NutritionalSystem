package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ConsultRecordVO {
    private String id;
    private String encounterId;
    private String patientId;
    private String taskId;
    private LocalDateTime consultTime;
    private String content;
    private Boolean signed;
    private String status;
    private Boolean synced;
    private String operatorName;
    private String deptName;
    private String source;
}
