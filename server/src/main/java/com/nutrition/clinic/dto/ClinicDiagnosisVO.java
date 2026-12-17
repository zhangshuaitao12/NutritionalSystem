package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ClinicDiagnosisVO {
    private String id;
    private String encounterId;
    private String patientId;
    private String icdCode;
    private String icdName;
    private String category;
    private String basis;
    private Boolean signed;
    private String status;
    private String operatorId;
    private String operatorName;
    private LocalDateTime diagnosedAt;
}
