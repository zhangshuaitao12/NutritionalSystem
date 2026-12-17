package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotNull;
import java.math.BigDecimal;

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
    private String remark;
}
