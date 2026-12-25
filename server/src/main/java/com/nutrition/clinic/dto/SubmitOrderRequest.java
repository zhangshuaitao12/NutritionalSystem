package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotEmpty;
import java.util.List;
import java.util.Map;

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

    /** 续编暂存医嘱时传入原单 id */
    private String orderId;

    /** 肠内制剂：粉 / 液 */
    private String prep;
    private String orderDept;
    private String deliverMeal;

    @NotEmpty(message = "请至少选择一个商品")
    private List<OrderItemDTO> items;

    /** 提交时营养素汇总（§5.5） */
    private Map<String, Object> nutrientSnapshot;
    /** 膳食：餐次能量日均 */
    private Map<String, Object> mealEnergy;
    /** 膳食：多日方案 */
    private List<Map<String, Object>> dietPlan;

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
        /** 系统计算：可用天数 */
        private Integer availableDays;
        /** 系统计算：能量密度 kcal/ml */
        private String density;
    }
}
