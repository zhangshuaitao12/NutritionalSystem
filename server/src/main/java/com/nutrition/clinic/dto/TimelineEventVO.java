package com.nutrition.clinic.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class TimelineEventVO {
    private String id;
    /** admit / screen / assess / diagnosis / treat / round / consult / edu */
    private String type;
    private String typeLabel;
    private String tone;
    /** 跳转患者详情 tab，入院可为空 */
    private String tab;
    private String time;
    private String date;
    private String title;
    private String summary;
    private String operator;
    private String dept;
    private String status;
    private List<TimelineFieldVO> fields = new ArrayList<TimelineFieldVO>();
}
