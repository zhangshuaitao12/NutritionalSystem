package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class MedicalHistoryVO {
    private String encounterId;
    private String chiefComplaint;
    private String presentIllness;
    private String pastHistory;
    private String allergyHistory;
    private String familyHistory;
    private String physicalExam;
    private String courseRecord;
    private String advice;
    private String marriageHistory;
    /** 数据来源，固定院方文案 */
    private String source;
    private LocalDateTime syncTime;
    private String updatedBy;
    private LocalDateTime updatedAt;
}