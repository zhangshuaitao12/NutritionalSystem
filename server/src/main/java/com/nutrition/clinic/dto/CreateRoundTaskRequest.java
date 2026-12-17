package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;

@Data
public class CreateRoundTaskRequest {
    @NotBlank
    private String encounterId;
    private String taskDate;
    private String source;
}
