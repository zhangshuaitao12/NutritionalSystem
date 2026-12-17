package com.nutrition.clinic.dto.scale;

import lombok.Data;

@Data
public class ScaleResultRuleDTO {
    private String key;
    private Integer minScore;
    private Integer maxScore;
    private String result;
    private String risk;
    private String advice;
    private String text;
}
