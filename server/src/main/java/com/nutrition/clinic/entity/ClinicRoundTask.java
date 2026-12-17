package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("clinic_round_task")
public class ClinicRoundTask {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private LocalDate taskDate;
    private String status;
    private String source;
    private String hospitalTag;
    private String recentRx;
    private String lastRoundSummary;
    private LocalDateTime doneAt;
    private LocalDateTime createdAt;
}
