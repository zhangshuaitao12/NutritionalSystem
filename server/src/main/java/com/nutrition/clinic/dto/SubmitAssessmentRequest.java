package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.util.Map;

@Data
public class SubmitAssessmentRequest {
    @NotBlank(message = "量表编码不能为空")
    private String scaleCode;

    @NotNull(message = "答卷不能为空")
    private Map<String, String> answers;

    /** true=签名并提交，false/null=仅确认提交 */
    private Boolean signed;
}
