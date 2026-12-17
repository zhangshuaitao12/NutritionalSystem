package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_diagnosis")
public class ClinicDiagnosis {
    @TableId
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
    private LocalDateTime createdAt;
}
