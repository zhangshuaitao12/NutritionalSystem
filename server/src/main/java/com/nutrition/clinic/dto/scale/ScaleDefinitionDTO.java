package com.nutrition.clinic.dto.scale;

import lombok.Data;

import java.util.List;

@Data
public class ScaleDefinitionDTO {
    private String code;
    private String bizType;
    private String name;
    private String fullName;
    private String category;
    private String version;
    private String refSource;
    private String description;
    private Boolean needAnthropometry;
    private String scoreUnit;
    private String scoringStrategy;
    private List<ScaleResultRuleDTO> resultRules;
    private List<ScaleSectionDTO> sections;
}
