package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.BizTemplateVO;
import com.nutrition.clinic.dto.CreateRoundTaskRequest;
import com.nutrition.clinic.dto.RoundPlanVO;
import com.nutrition.clinic.dto.RoundRecordVO;
import com.nutrition.clinic.dto.RoundTaskVO;
import com.nutrition.clinic.dto.SaveRoundPlanRequest;
import com.nutrition.clinic.dto.SubmitRoundRequest;
import com.nutrition.clinic.service.RoundService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1")
public class RoundController {

    private final RoundService roundService;

    public RoundController(RoundService roundService) {
        this.roundService = roundService;
    }

    @GetMapping("/rounds/tasks")
    public Result<Map<String, Object>> tasks(
            @RequestParam(required = false, defaultValue = "today") String range,
            @RequestParam(required = false) String hospNo,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String deptName,
            @RequestParam(required = false) String tag) {
        return Result.ok(roundService.listTasks(range, hospNo, name, deptName, tag));
    }

    @PostMapping("/rounds/tasks")
    public Result<RoundTaskVO> createTask(@Validated @RequestBody CreateRoundTaskRequest request) {
        return Result.ok(roundService.createTask(request));
    }

    @PostMapping("/rounds/tasks/{id}/cancel")
    public Result<Void> cancelTask(@PathVariable String id) {
        roundService.cancelTask(id);
        return Result.ok();
    }

    @GetMapping("/rounds/templates")
    public Result<List<BizTemplateVO>> templates() {
        return Result.ok(roundService.templates());
    }

    @GetMapping("/rounds/quick-options")
    public Result<List<String>> quickOptions() {
        return Result.ok(roundService.quickOptions());
    }

    @GetMapping("/encounters/{encounterId}/rounds")
    public Result<List<RoundRecordVO>> listRecords(@PathVariable String encounterId) {
        return Result.ok(roundService.listRecords(encounterId));
    }

    @PostMapping("/encounters/{encounterId}/rounds")
    public Result<RoundRecordVO> submit(@PathVariable String encounterId,
                                        @Validated @RequestBody SubmitRoundRequest request,
                                        HttpServletRequest httpRequest) {
        return Result.ok(roundService.submitRecord(encounterId, request, httpRequest));
    }

    @GetMapping("/rounds/{id}")
    public Result<RoundRecordVO> detail(@PathVariable String id) {
        return Result.ok(roundService.getRecord(id));
    }

    @PostMapping("/rounds/{id}/sign")
    public Result<RoundRecordVO> sign(@PathVariable String id) {
        return Result.ok(roundService.signRecord(id));
    }

    @PostMapping("/rounds/{id}/void")
    public Result<Void> voidRecord(@PathVariable String id) {
        roundService.voidRecord(id);
        return Result.ok();
    }

    @GetMapping("/encounters/{encounterId}/round-plan")
    public Result<RoundPlanVO> getPlan(@PathVariable String encounterId) {
        return Result.ok(roundService.getPlan(encounterId));
    }

    @PutMapping("/encounters/{encounterId}/round-plan")
    public Result<RoundPlanVO> savePlan(@PathVariable String encounterId,
                                        @RequestBody SaveRoundPlanRequest request) {
        return Result.ok(roundService.savePlan(encounterId, request));
    }

    @PostMapping("/encounters/{encounterId}/round-plan/stop")
    public Result<RoundPlanVO> stopPlan(@PathVariable String encounterId) {
        return Result.ok(roundService.stopPlan(encounterId));
    }
}
