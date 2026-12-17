package com.nutrition.clinic.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class EncounterVO {
    private String id;
    private String patientId;
    private String patientName;
    private String sex;
    private Integer ageYears;
    private Integer ageMonths;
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
    private List<String> tags;
    private Boolean starred;
    private Boolean inWorkbench;
}
