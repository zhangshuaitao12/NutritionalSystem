package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("clinic_body_measure")
public class ClinicBodyMeasure {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private LocalDateTime measureTime;
    private BigDecimal heightCm;
    private BigDecimal weightKg;
    private BigDecimal bmi;
    private String remark;
    private String operatorName;
    private LocalDateTime createdAt;
}
