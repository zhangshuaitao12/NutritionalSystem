package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.MedicalHistoryVO;
import com.nutrition.clinic.dto.SaveMedicalHistoryRequest;
import com.nutrition.clinic.service.HistoryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;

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

    @PutMapping("/encounters/{encounterId}/history")
    public Result<MedicalHistoryVO> save(@PathVariable String encounterId,
                                         @RequestBody SaveMedicalHistoryRequest request,
                                         HttpServletRequest httpRequest) {
        return Result.ok(historyService.save(encounterId, request, httpRequest));
    }
}
