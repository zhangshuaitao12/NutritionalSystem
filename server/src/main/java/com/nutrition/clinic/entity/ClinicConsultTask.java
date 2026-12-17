package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_consult_task")
public class ClinicConsultTask {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private String hisApplyId;
    private LocalDateTime reqDate;
    private String status;
    private String consultType;
    private String invitedDept;
    private String reqDept;
    private String reqDoctor;
    private String purpose;
    private String hospitalTag;
    private String assessSummary;
    private Boolean starred;
    private LocalDateTime createdAt;
}
