package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.Map;

@Data
public class SubmitSettingRequest {
    @NotNull(message = "能量不能为空")
    private BigDecimal energyKcal;
    @NotNull(message = "蛋白质不能为空")
    private BigDecimal proteinG;
    @NotNull(message = "脂肪不能为空")
    private BigDecimal fatG;
    @NotNull(message = "碳水化合物不能为空")
    private BigDecimal carbG;

    private String formula;
    private String weightMode;
    private Integer dietRatio;
    private Integer enteralRatio;
    private Integer parenteralRatio;
    private BigDecimal deviationPct;
    private String remark;
    private Map<String, Object> params;
    private Map<String, Object> targets;
}