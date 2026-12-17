package com.nutrition.clinic.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class WorkbenchStatsVO {
    private Integer inpatientCount;
    private Integer workbenchPatientCount;
    private Integer roundToday;
    private Integer roundOverdue;
    private Integer consultPending;
    private Integer preparePending;
    private Integer deliveryPending;
    private Integer rescreenPending;
    private Integer reassessPending;
    private List<EncounterVO> workbenchPatients = new ArrayList<EncounterVO>();
}
