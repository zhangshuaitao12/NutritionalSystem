package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ConsultTaskVO {
    private String id;
    private String encounterId;
    private String patientId;
    private String patientName;
    private String sex;
    private Integer ageYears;
    private String hospNo;
    private String bedNo;
    private String deptName;
    private String wardName;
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
}
