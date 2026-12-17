package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class LabReportVO {
    private String id;
    private String encounterId;
    private String reportName;
    private LocalDateTime reportTime;
    private String specimen;
    private String source;
    private Boolean abnormal;
    private String summary;
    private List<LabItemVO> items = new ArrayList<LabItemVO>();
}
