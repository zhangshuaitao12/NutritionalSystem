package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_consult_record")
public class ClinicConsultRecord {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private String taskId;
    private LocalDateTime consultTime;
    private String content;
    private Boolean signed;
    private String status;
    private Boolean synced;
    private String operatorId;
    private String operatorName;
    private String deptName;
    private String source;
    private LocalDateTime createdAt;
}
