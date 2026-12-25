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
    private String projectName;
    private String title;
    private LocalDateTime reportTime;
    private String specimen;
    private String source;
    private String reportType;
    private String status;
    private String applyDept;
    private String applyDoctor;
    private LocalDateTime applyTime;
    private String clinicalNote;
    private String reportUrl;
    private Boolean abnormal;
    private String summary;
    private List<LabItemVO> items = new ArrayList<LabItemVO>();
}