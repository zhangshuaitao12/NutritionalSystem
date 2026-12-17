package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_medical_history")
public class ClinicMedicalHistory {
    @TableId
    private String encounterId;
    private String patientId;
    private String chiefComplaint;
    private String presentIllness;
    private String pastHistory;
    private String allergyHistory;
    private String dietHabit;
    private String familyHistory;
    private String updatedBy;
    private LocalDateTime updatedAt;
}
