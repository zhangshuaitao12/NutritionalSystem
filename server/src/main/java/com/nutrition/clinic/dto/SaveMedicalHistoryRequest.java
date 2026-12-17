package com.nutrition.clinic.dto;

import lombok.Data;

@Data
public class SaveMedicalHistoryRequest {
    private String chiefComplaint;
    private String presentIllness;
    private String pastHistory;
    private String allergyHistory;
    private String dietHabit;
    private String familyHistory;
}
