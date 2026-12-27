package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class EncounterVisitVO {
    private String id;
    private String hospNo;
    private String status;
    private LocalDate admitDate;
    private LocalDate dischargeDate;
    private String deptName;
    private String wardName;
    private String bedNo;
}