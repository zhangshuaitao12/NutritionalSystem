package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.LabReportVO;
import com.nutrition.clinic.service.LabService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/v1")
public class LabController {

    private final LabService labService;

    public LabController(LabService labService) {
        this.labService = labService;
    }

    @GetMapping("/encounters/{encounterId}/labs")
    public Result<List<LabReportVO>> list(@PathVariable String encounterId,
                                          @RequestParam(required = false) Boolean onlyAbnormal) {
        return Result.ok(labService.listByEncounter(encounterId, onlyAbnormal));
    }

    @GetMapping("/labs/{id}")
    public Result<LabReportVO> detail(@PathVariable String id) {
        return Result.ok(labService.getById(id));
    }
}
