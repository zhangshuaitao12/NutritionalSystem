package com.nutrition.clinic.dto.scale;

import lombok.Data;

import java.util.List;

@Data
public class ScaleSectionDTO {
    private String id;
    private String title;
    private List<ScaleItemDTO> items;
}
