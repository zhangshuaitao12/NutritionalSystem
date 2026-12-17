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
    private String dietHabit;
    private String familyHistory;
    private String updatedBy;
    private LocalDateTime updatedAt;
}
