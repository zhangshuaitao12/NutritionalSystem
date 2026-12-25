package com.nutrition.clinic.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class CreateLabReportRequest {
    private String projectName;
    private String specimen;
    private String title;
    private List<CreateLabItemRequest> items = new ArrayList<CreateLabItemRequest>();

    @Data
    public static class CreateLabItemRequest {
        private String itemName;
        private String resultValue;
        private String unit;
        private String refRange;
        private String flag;
    }
}