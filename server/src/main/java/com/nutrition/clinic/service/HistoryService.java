package com.nutrition.clinic.service;

import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.MedicalHistoryVO;
import com.nutrition.clinic.dto.SaveMedicalHistoryRequest;
import com.nutrition.clinic.entity.ClinicMedicalHistory;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.mapper.ClinicMedicalHistoryMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import javax.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;

@Service
public class HistoryService {

    private final ClinicMedicalHistoryMapper historyMapper;
    private final EncounterMapper encounterMapper;

    public HistoryService(ClinicMedicalHistoryMapper historyMapper, EncounterMapper encounterMapper) {
        this.historyMapper = historyMapper;
        this.encounterMapper = encounterMapper;
    }

    public MedicalHistoryVO get(String encounterId) {
        requireEncounter(encounterId);
        ClinicMedicalHistory row = historyMapper.selectById(encounterId);
        return toVo(encounterId, row);
    }

    @Transactional
    public MedicalHistoryVO save(String encounterId, SaveMedicalHistoryRequest req, HttpServletRequest request) {
        Encounter e = requireEncounter(encounterId);
        ClinicMedicalHistory row = historyMapper.selectById(encounterId);
        boolean insert = row == null;
        if (insert) {
            row = new ClinicMedicalHistory();
            row.setEncounterId(encounterId);
            row.setPatientId(e.getPatientId());
        }
        row.setChiefComplaint(trim(req.getChiefComplaint()));
        row.setPresentIllness(trim(req.getPresentIllness()));
        row.setPastHistory(trim(req.getPastHistory()));
        row.setAllergyHistory(trim(req.getAllergyHistory()));
        row.setDietHabit(trim(req.getDietHabit()));
        row.setFamilyHistory(trim(req.getFamilyHistory()));
        String name = (String) request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME);
        row.setUpdatedBy(StringUtils.hasText(name) ? name : "系统");
        row.setUpdatedAt(LocalDateTime.now());
        if (insert) {
            historyMapper.insert(row);
        } else {
            historyMapper.updateById(row);
        }
        return toVo(encounterId, row);
    }

    private MedicalHistoryVO toVo(String encounterId, ClinicMedicalHistory row) {
        MedicalHistoryVO vo = new MedicalHistoryVO();
        vo.setEncounterId(encounterId);
        if (row == null) {
            return vo;
        }
        vo.setChiefComplaint(row.getChiefComplaint());
        vo.setPresentIllness(row.getPresentIllness());
        vo.setPastHistory(row.getPastHistory());
        vo.setAllergyHistory(row.getAllergyHistory());
        vo.setDietHabit(row.getDietHabit());
        vo.setFamilyHistory(row.getFamilyHistory());
        vo.setUpdatedBy(row.getUpdatedBy());
        vo.setUpdatedAt(row.getUpdatedAt());
        return vo;
    }

    private String trim(String s) {
        return s == null ? null : s.trim();
    }

    private Encounter requireEncounter(String id) {
        Encounter e = encounterMapper.selectById(id);
        if (e == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        return e;
    }
}
