package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.CreateLabReportRequest;
import com.nutrition.clinic.dto.LabCurvePointVO;
import com.nutrition.clinic.dto.LabItemVO;
import com.nutrition.clinic.dto.LabReportVO;
import com.nutrition.clinic.service.LabService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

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

    @PostMapping("/encounters/{encounterId}/labs/sync")
    public Result<Map<String, Object>> sync(@PathVariable String encounterId) {
        int added = labService.syncFromLis(encounterId);
        Map<String, Object> body = new HashMap<String, Object>();
        body.put("added", added);
        return Result.ok(body);
    }

    @PostMapping("/encounters/{encounterId}/labs")
    public Result<LabReportVO> create(@PathVariable String encounterId,
                                      @RequestBody CreateLabReportRequest request,
                                      HttpServletRequest httpRequest) {
        return Result.ok(labService.createManual(encounterId, request, httpRequest));
    }

    @PostMapping("/labs/{id}/void")
    public Result<LabReportVO> voidReport(@PathVariable String id) {
        return Result.ok(labService.voidReport(id));
    }

    @PostMapping("/lab-items/{itemId}/star")
    public Result<LabItemVO> star(@PathVariable String itemId) {
        return Result.ok(labService.toggleItemStar(itemId));
    }

    @GetMapping("/encounters/{encounterId}/labs/curve")
    public Result<List<LabCurvePointVO>> curve(@PathVariable String encounterId,
                                                 @RequestParam String itemName) {
        return Result.ok(labService.curveByItemName(encounterId, itemName));
    }
}