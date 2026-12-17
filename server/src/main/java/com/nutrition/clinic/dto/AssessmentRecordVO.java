package com.nutrition.clinic.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@Data
public class AssessmentRecordVO {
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
    private Map<String, String> answers;
    private String status;
    private String operatorId;
    private String operatorName;
    private LocalDateTime assessedAt;
}
