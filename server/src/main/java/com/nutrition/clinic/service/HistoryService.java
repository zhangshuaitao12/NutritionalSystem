package com.nutrition.clinic.service;

import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.MedicalHistoryVO;
import com.nutrition.clinic.entity.ClinicMedicalHistory;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.mapper.ClinicMedicalHistoryMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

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
    public MedicalHistoryVO syncFromHospital(String encounterId) {
        Encounter e = requireEncounter(encounterId);
        HospitalHistoryStub.StubRecord stub = HospitalHistoryStub.get(e.getPatientId());
        if (stub == null) {
            throw new BusinessException(404, "暂无院方病史数据（演示未配置该患者）");
        }
        LocalDateTime now = LocalDateTime.now();
        ClinicMedicalHistory row = historyMapper.selectById(encounterId);
        boolean insert = row == null;
        if (insert) {
            row = new ClinicMedicalHistory();
            row.setEncounterId(encounterId);
            row.setPatientId(e.getPatientId());
        }
        row.setChiefComplaint(stub.chiefComplaint);
        row.setPresentIllness(stub.presentIllness);
        row.setPastHistory(stub.pastHistory);
        row.setAllergyHistory(stub.allergyHistory);
        row.setFamilyHistory(stub.familyHistory);
        row.setPhysicalExam(stub.physicalExam);
        row.setCourseRecord(stub.courseRecord);
        row.setAdvice(stub.advice);
        row.setMarriageHistory(stub.marriageHistory);
        row.setDataSource(HospitalHistoryStub.SOURCE);
        row.setSyncTime(now);
        row.setUpdatedBy(HospitalHistoryStub.SOURCE);
        row.setUpdatedAt(now);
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
            vo.setSource(HospitalHistoryStub.SOURCE);
            return vo;
        }
        vo.setChiefComplaint(row.getChiefComplaint());
        vo.setPresentIllness(row.getPresentIllness());
        vo.setPastHistory(row.getPastHistory());
        vo.setAllergyHistory(row.getAllergyHistory());
        vo.setFamilyHistory(row.getFamilyHistory());
        vo.setPhysicalExam(row.getPhysicalExam());
        vo.setCourseRecord(row.getCourseRecord());
        vo.setAdvice(row.getAdvice());
        vo.setMarriageHistory(row.getMarriageHistory());
        vo.setSource(StringUtils.hasText(row.getDataSource()) ? row.getDataSource() : HospitalHistoryStub.SOURCE);
        vo.setSyncTime(row.getSyncTime());
        vo.setUpdatedBy(row.getUpdatedBy());
        vo.setUpdatedAt(row.getUpdatedAt());
        return vo;
    }

    private Encounter requireEncounter(String id) {
        Encounter e = encounterMapper.selectById(id);
        if (e == null) {
            throw new BusinessException(404, "就诊记录不存在");
        }
        return e;
    }
}