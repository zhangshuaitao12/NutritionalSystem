package com.nutrition.clinic.dto.scale;

import lombok.Data;

import java.util.List;

@Data
public class ScaleItemDTO {
    private String id;
    private String type;
    private Boolean required;
    private String label;
    private String scoreMode;
    private Integer groupScore;
    private List<ScaleOptionDTO> options;
    private List<ScaleOptionGroupDTO> optionGroups;
}
