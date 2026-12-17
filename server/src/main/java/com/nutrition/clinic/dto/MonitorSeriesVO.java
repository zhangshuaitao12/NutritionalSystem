package com.nutrition.clinic.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class MonitorSeriesVO {
    private String key;
    private String name;
    private String unit;
    private List<MonitorSeriesPointVO> points = new ArrayList<MonitorSeriesPointVO>();
}
