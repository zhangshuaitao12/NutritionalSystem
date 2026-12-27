package com.nutrition.clinic.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MonitorSeriesPointVO {
    private String time;
    private String label;
    private String value;
    private String unit;
    private String flag;
    /** in | out */
    private String visitType;
}
