package com.nutrition.clinic.dto.scale;

import lombok.Data;

import java.util.List;

@Data
public class ScaleOptionGroupDTO {
    private String title;
    private List<ScaleOptionDTO> options;
}