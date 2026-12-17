package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("screening_record")
public class ScreeningRecord {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private String scaleCode;
    private String scaleName;
    private BigDecimal score;
    private String resultText;
    private String risk;
    private String advice;
    private String ruleKey;
    @TableField("answers_json")
    private String answersJson;
    private String status;
    private String operatorId;
    private String operatorName;
    private LocalDateTime screenedAt;
    private LocalDateTime createdAt;
}
