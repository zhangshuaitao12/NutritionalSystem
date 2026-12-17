package com.nutrition.clinic.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BizTemplateVO {
    private String id;
    private String scope;
    private String category;
    private String name;
    private String description;
    private String content;
}
