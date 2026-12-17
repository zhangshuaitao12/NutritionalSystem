package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("encounter")
public class Encounter {
    @TableId
    private String id;
    private String patientId;
    private String visitNo;
    private String hospNo;
    private String status;
    private LocalDate admitDate;
    private LocalDate dischargeDate;
    private String deptName;
    private String wardName;
    private String bedNo;
    private String admitDiagnosis;
    private BigDecimal heightCm;
    private BigDecimal weightKg;
    private BigDecimal bmi;
    private BigDecimal balance;
    private String managerName;
    private String risk;
    private String screenSummary;
    private String assessSummary;
    private String diagnosisSummary;
    private String treatSummary;
    private String consultSummary;
    private String labAbnormal;
    private String roundPlan;
    @TableField("tags_json")
    private String tagsJson;
    private Boolean starred;
    private Boolean inWorkbench;
    private Integer ageYears;
    private Integer ageMonths;
    private LocalDateTime createdAt;
}
