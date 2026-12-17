package com.nutrition.clinic.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class MonitorDashboardVO {
    private List<MonitorSeriesVO> screenSeries = new ArrayList<MonitorSeriesVO>();
    private List<MonitorSeriesVO> assessSeries = new ArrayList<MonitorSeriesVO>();
    private List<MonitorSeriesVO> labSeries = new ArrayList<MonitorSeriesVO>();
    private List<BodyMeasureVO> bodyMeasures = new ArrayList<BodyMeasureVO>();
    private List<LabReportVO> recentLabs = new ArrayList<LabReportVO>();
}
