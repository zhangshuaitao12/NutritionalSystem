package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_lab_report")
public class ClinicLabReport {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private String reportName;
    private LocalDateTime reportTime;
    private String specimen;
    private String source;
    private Boolean abnormal;
    private String summary;
    private LocalDateTime createdAt;
}
