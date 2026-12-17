package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;

@Data
public class SubmitConsultRequest {
    private String taskId;
    private String consultTime;
    @NotBlank
    private String content;
    private Boolean signed;
    private Boolean draft;
    private Boolean synced;
}
