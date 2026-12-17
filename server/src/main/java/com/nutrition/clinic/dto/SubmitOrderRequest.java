package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotEmpty;
import java.util.List;

@Data
public class SubmitOrderRequest {
    /** 临嘱 / 长嘱 */
    @NotBlank
    private String orderType;

    /** 肠内 / 肠外 / 膳食 */
    @NotBlank
    private String category;

    private Boolean urgent;
    private Boolean signed;

    @NotEmpty(message = "请至少选择一个商品")
    private List<OrderItemDTO> items;

    @Data
    public static class OrderItemDTO {
        @NotBlank
        private String productId;
        private String dose;
        private String doseUnit;
        private String freq;
        private String usageText;
        /** 数量，默认 1 */
        private Integer qty;
        /** 疗程(天) */
        private Integer days;
        /** 单次液量 */
        private String liquid;
        /** 标签说明 */
        private String label;
        /** 执行餐次 */
        private List<String> meals;
    }
}
