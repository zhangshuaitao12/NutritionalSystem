package com.nutrition.clinic.dto;

import lombok.Data;

@Data
public class ReadmitEncounterRequest {
    /** 可选：入院科室，默认沿用上次出院科室 */
    private String deptName;
    private String wardName;
    private String bedNo;
}