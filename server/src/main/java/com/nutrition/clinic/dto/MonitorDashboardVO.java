package com.nutrition.clinic.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Data
public class MonitorDashboardVO {
    private List<Map<String, Object>> tree = new ArrayList<Map<String, Object>>();
    private List<String> defaultPanelIds = new ArrayList<String>();
    private String admitDate;
    private String firstIntervention;
    private Map<String, List<MonitorSeriesPointVO>> series = new LinkedHashMap<String, List<MonitorSeriesPointVO>>();

    private List<MonitorSeriesVO> screenSeries = new ArrayList<MonitorSeriesVO>();
    private List<MonitorSeriesVO> assessSeries = new ArrayList<MonitorSeriesVO>();
    private List<MonitorSeriesVO> labSeries = new ArrayList<MonitorSeriesVO>();
    private List<BodyMeasureVO> bodyMeasures = new ArrayList<BodyMeasureVO>();
    private List<LabReportVO> recentLabs = new ArrayList<LabReportVO>();
}
