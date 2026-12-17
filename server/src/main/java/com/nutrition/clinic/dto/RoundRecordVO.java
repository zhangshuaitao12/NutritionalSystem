package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
public class RoundRecordVO {
    private String id;
    private String encounterId;
    private String patientId;
    private String taskId;
    private LocalDateTime roundTime;
    private String content;
    private List<String> quickOptions;
    private List<Map<String, Object>> adverseEvents;
    private Boolean signed;
    private String status;
    private String operatorName;
    private String deptName;
    private String source;
}
