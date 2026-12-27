package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.EncounterVisitVO;
import com.nutrition.clinic.dto.EncounterVO;
import com.nutrition.clinic.dto.ReadmitEncounterRequest;
import com.nutrition.clinic.dto.TimelineEventVO;
import com.nutrition.clinic.dto.UpdateEncounterProfileRequest;
import com.nutrition.clinic.service.EncounterService;
import com.nutrition.clinic.service.TimelineService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1/encounters")
public class EncounterController {

    private final EncounterService encounterService;
    private final TimelineService timelineService;

    public EncounterController(EncounterService encounterService, TimelineService timelineService) {
        this.encounterService = encounterService;
        this.timelineService = timelineService;
    }

    @GetMapping("/inpatients")
    public Result<Map<String, Object>> inpatients(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String hospNo,
            @RequestParam(required = false) String deptName,
            @RequestParam(required = false) String wardName,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) String risk,
            @RequestParam(required = false) String treat,
            @RequestParam(required = false) String admitFrom,
            @RequestParam(required = false) String admitTo,
            @RequestParam(required = false) Boolean onlyStar,
            @RequestParam(required = false) Boolean onlyRound) {
        return Result.ok(encounterService.listInpatients(
                keyword, hospNo, deptName, wardName, tag, risk, treat,
                admitFrom, admitTo, onlyStar, onlyRound));
    }

    @GetMapping("/discharged")
    public Result<Map<String, Object>> discharged(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String hospNo,
            @RequestParam(required = false) String deptName,
            @RequestParam(required = false) String wardName,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) String risk,
            @RequestParam(required = false) String admitFrom,
            @RequestParam(required = false) String admitTo,
            @RequestParam(required = false) String dischargeFrom,
            @RequestParam(required = false) String dischargeTo) {
        return Result.ok(encounterService.listDischarged(
                keyword, hospNo, deptName, wardName, tag, risk,
                admitFrom, admitTo, dischargeFrom, dischargeTo));
    }

    @GetMapping("/{id}")
    public Result<EncounterVO> detail(@PathVariable String id) {
        return Result.ok(encounterService.getById(id));
    }

    @GetMapping("/{id}/visits")
    public Result<List<EncounterVisitVO>> visits(@PathVariable String id) {
        return Result.ok(encounterService.listVisitsByEncounterId(id));
    }

    @PostMapping("/{id}/readmit")
    public Result<EncounterVO> readmit(@PathVariable String id,
                                       @RequestBody(required = false) ReadmitEncounterRequest request) {
        return Result.ok(encounterService.readmit(id, request));
    }

    @GetMapping("/{id}/timeline")
    public Result<List<TimelineEventVO>> timeline(@PathVariable String id) {
        return Result.ok(timelineService.listByEncounter(id));
    }

    @PostMapping("/{id}/star")
    public Result<EncounterVO> toggleStar(@PathVariable String id) {
        return Result.ok(encounterService.toggleStar(id));
    }

    @PostMapping("/{id}/workbench")
    public Result<EncounterVO> toggleWorkbench(@PathVariable String id) {
        return Result.ok(encounterService.toggleWorkbench(id));
    }

    @PostMapping("/{id}/profile")
    public Result<EncounterVO> updateProfile(@PathVariable String id,
                                             @RequestBody UpdateEncounterProfileRequest request) {
        return Result.ok(encounterService.updateProfile(id, request));
    }
}
