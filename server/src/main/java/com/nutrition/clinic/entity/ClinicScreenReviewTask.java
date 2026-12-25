package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("clinic_screen_review_task")
public class ClinicScreenReviewTask {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    /** screen | assess */
    private String taskType;
    private LocalDate dueDate;
    /** pending | done | cancelled */
    private String status;
    private String refScreeningId;
    private String lastScaleName;
    private BigDecimal lastScore;
    private String lastResult;
    private LocalDateTime lastScreenedAt;
    private LocalDateTime createdAt;
    private LocalDateTime doneAt;
}