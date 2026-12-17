package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("clinic_round_plan")
public class ClinicRoundPlan {
    @TableId
    private String encounterId;
    private String patientId;
    private Boolean active;
    private String mode;
    private Integer intervalDays;
    private LocalDate nextDate;
    private String remark;
    private LocalDateTime updatedAt;
}
