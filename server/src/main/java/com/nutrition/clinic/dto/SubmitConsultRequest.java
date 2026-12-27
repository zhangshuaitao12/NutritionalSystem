package com.nutrition.clinic.dto;

import lombok.Data;

@Data
public class SubmitConsultRequest {
    private String taskId;
    private String consultTime;
    private String content;
    private Boolean signed;
    private Boolean draft;
    private Boolean synced;
}
