package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.LabItemVO;
import com.nutrition.clinic.dto.LabReportVO;
import com.nutrition.clinic.entity.ClinicLabItem;
import com.nutrition.clinic.entity.ClinicLabReport;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.mapper.ClinicLabItemMapper;
import com.nutrition.clinic.mapper.ClinicLabReportMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class LabService {

    private final ClinicLabReportMapper reportMapper;
    private final ClinicLabItemMapper itemMapper;
    private final EncounterMapper encounterMapper;

    public LabService(ClinicLabReportMapper reportMapper,
                      ClinicLabItemMapper itemMapper,
                      EncounterMapper encounterMapper) {
        this.reportMapper = reportMapper;
        this.itemMapper = itemMapper;
        this.encounterMapper = encounterMapper;
    }

    public List<LabReportVO> listByEncounter(String encounterId, Boolean onlyAbnormal) {
        requireEncounter(encounterId);
        LambdaQueryWrapper<ClinicLabReport> q = new LambdaQueryWrapper<ClinicLabReport>()
                .eq(ClinicLabReport::getEncounterId, encounterId)
                .orderByDesc(ClinicLabReport::getReportTime);
        if (Boolean.TRUE.equals(onlyAbnormal)) {
            q.eq(ClinicLabReport::getAbnormal, true);
        }
        List<ClinicLabReport> rows = reportMapper.selectList(q);
        if (rows.isEmpty()) {
            return Collections.emptyList();
        }
        List<String> ids = rows.stream().map(ClinicLabReport::getId).collect(Collectors.toList());
        List<ClinicLabItem> items = itemMapper.selectList(new LambdaQueryWrapper<ClinicLabItem>()
                .in(ClinicLabItem::getReportId, ids)
                .orderByAsc(ClinicLabItem::getSortNo));
        Map<String, List<ClinicLabItem>> map = new HashMap<String, List<ClinicLabItem>>();
        for (ClinicLabItem it : items) {
            List<ClinicLabItem> list = map.get(it.getReportId());
            if (list == null) {
                list = new ArrayList<ClinicLabItem>();
                map.put(it.getReportId(), list);
            }
            list.add(it);
        }
        List<LabReportVO> result = new ArrayList<LabReportVO>();
        for (ClinicLabReport row : rows) {
            result.add(toVo(row, map.get(row.getId())));
        }
        return result;
    }

    public LabReportVO getById(String id) {
        ClinicLabReport row = reportMapper.selectById(id);
        if (row == null) {
            throw new BusinessException(404, "检验报告不存在");
        }
        List<ClinicLabItem> items = itemMapper.selectList(new LambdaQueryWrapper<ClinicLabItem>()
                .eq(ClinicLabItem::getReportId, id)
                .orderByAsc(ClinicLabItem::getSortNo));
        return toVo(row, items);
    }

    private LabReportVO toVo(ClinicLabReport row, List<ClinicLabItem> items) {
        LabReportVO vo = new LabReportVO();
        vo.setId(row.getId());
        vo.setEncounterId(row.getEncounterId());
        vo.setReportName(row.getReportName());
        vo.setReportTime(row.getReportTime());
        vo.setSpecimen(row.getSpecimen());
        vo.setSource(row.getSource());
        vo.setAbnormal(row.getAbnormal());
        vo.setSummary(row.getSummary());
        if (items != null) {
            for (ClinicLabItem it : items) {
                LabItemVO iv = new LabItemVO();
                iv.setId(it.getId());
                iv.setItemCode(it.getItemCode());
                iv.setItemName(it.getItemName());
                iv.setResultValue(it.getResultValue());
                iv.setUnit(it.getUnit());
                iv.setRefRange(it.getRefRange());
                iv.setFlag(it.getFlag());
                vo.getItems().add(iv);
            }
        }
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
