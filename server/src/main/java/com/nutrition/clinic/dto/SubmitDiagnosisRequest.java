package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;

@Data
public class SubmitDiagnosisRequest {
    @NotBlank(message = "诊断编码不能为空")
    private String icdCode;

    private String basis;

    /** 是否签名并提交 */
    private Boolean signed;
}
