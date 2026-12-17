package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;

@Data
public class SubmitRoundRequest {
    /** 草稿继续编辑时传入原记录 id */
    private String id;
    private String taskId;
    private String roundTime;
    @NotBlank
    private String content;
    private List<String> quickOptions;
    private List<Map<String, Object>> adverseEvents;
    private Boolean signed;
    private Boolean draft;
}
