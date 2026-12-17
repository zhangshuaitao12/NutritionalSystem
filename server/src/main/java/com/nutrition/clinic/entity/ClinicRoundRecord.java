package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_round_record")
public class ClinicRoundRecord {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private String taskId;
    private LocalDateTime roundTime;
    private String content;
    private String quickOptionsJson;
    private String adverseEventsJson;
    private Boolean signed;
    private String status;
    private String operatorId;
    private String operatorName;
    private String deptName;
    private String source;
    private LocalDateTime createdAt;
}
