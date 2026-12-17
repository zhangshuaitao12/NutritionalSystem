package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;

@Data
public class SubmitEduRequest {
    private String eduType;
    @NotBlank
    private String title;
    private String description;
    @NotBlank
    private String content;
    private String deptName;
    private String eduTime;
}
