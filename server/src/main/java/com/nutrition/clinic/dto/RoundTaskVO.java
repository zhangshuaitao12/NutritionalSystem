package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class RoundTaskVO {
    private String id;
    private String encounterId;
    private String patientId;
    private String patientName;
    private String sex;
    private Integer ageYears;
    private String hospNo;
    private String deptName;
    private String wardName;
    private String bedNo;
    private LocalDate taskDate;
    private String status;
    private Boolean overdue;
    private String source;
    private String hospitalTag;
    private String recentRx;
    private String lastRoundSummary;
    private LocalDateTime doneAt;
}
