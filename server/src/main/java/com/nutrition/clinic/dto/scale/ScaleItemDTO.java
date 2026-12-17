package com.nutrition.clinic.dto.scale;

import lombok.Data;

import java.util.List;

@Data
public class ScaleItemDTO {
    private String id;
    private String type;
    private Boolean required;
    private String label;
    private List<ScaleOptionDTO> options;
}
