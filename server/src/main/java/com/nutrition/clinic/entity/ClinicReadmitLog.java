package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_readmit_log")
public class ClinicReadmitLog {
    @TableId
    private String id;
    private String patientId;
    private String fromEncounterId;
    private String toEncounterId;
    private String operatorName;
    private LocalDateTime readmitAt;
}