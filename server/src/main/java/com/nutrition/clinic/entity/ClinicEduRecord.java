package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_edu_record")
public class ClinicEduRecord {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private String eduType;
    private String title;
    private String description;
    private String content;
    private String deptName;
    private String status;
    private String operatorId;
    private String operatorName;
    private LocalDateTime eduTime;
    private LocalDateTime createdAt;
}
