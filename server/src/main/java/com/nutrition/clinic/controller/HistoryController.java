package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.MedicalHistoryVO;
import com.nutrition.clinic.service.HistoryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1")
public class HistoryController {

    private final HistoryService historyService;

    public HistoryController(HistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping("/encounters/{encounterId}/history")
    public Result<MedicalHistoryVO> get(@PathVariable String encounterId) {
        return Result.ok(historyService.get(encounterId));
    }

    @PostMapping("/encounters/{encounterId}/history/sync")
    public Result<MedicalHistoryVO> sync(@PathVariable String encounterId) {
        return Result.ok(historyService.syncFromHospital(encounterId));
    }
}