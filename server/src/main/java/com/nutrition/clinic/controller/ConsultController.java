package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.BizTemplateVO;
import com.nutrition.clinic.dto.ConsultRecordVO;
import com.nutrition.clinic.dto.ConsultTaskVO;
import com.nutrition.clinic.dto.IdsRequest;
import com.nutrition.clinic.dto.SubmitConsultRequest;
import com.nutrition.clinic.service.ConsultService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1")
public class ConsultController {

    private final ConsultService consultService;

    public ConsultController(ConsultService consultService) {
        this.consultService = consultService;
    }

    @GetMapping("/consults/tasks")
    public Result<Map<String, Object>> tasks(
            @RequestParam(required = false, defaultValue = "pending") String status,
            @RequestParam(required = false) String reqFrom,
            @RequestParam(required = false) String reqTo,
            @RequestParam(required = false) String invitedDept,
            @RequestParam(required = false) String bed,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String reqDept,
            @RequestParam(required = false) Boolean onlyStar) {
        return Result.ok(consultService.listTasks(status, reqFrom, reqTo, invitedDept, bed, tag, name, reqDept, onlyStar));
    }

    @PostMapping("/consults/tasks/{id}/star")
    public Result<ConsultTaskVO> toggleStar(@PathVariable String id) {
        return Result.ok(consultService.toggleStar(id));
    }

    @PostMapping("/consults/tasks/{id}/void")
    public Result<Void> voidTask(@PathVariable String id) {
        consultService.voidTask(id);
        return Result.ok();
    }

    @PostMapping("/consults/sync")
    public Result<Map<String, Object>> sync() {
        return Result.ok(consultService.syncFromHis());
    }

    @PostMapping("/consults/move-to-disease")
    public Result<Map<String, Object>> moveToDisease(@RequestBody IdsRequest request) {
        return Result.ok(consultService.moveToDisease(request == null ? null : request.getIds()));
    }

    @GetMapping("/consults/templates")
    public Result<List<BizTemplateVO>> templates() {
        return Result.ok(consultService.templates());
    }

    @GetMapping("/encounters/{encounterId}/consults")
    public Result<List<ConsultRecordVO>> listRecords(@PathVariable String encounterId) {
        return Result.ok(consultService.listRecords(encounterId));
    }

    @GetMapping("/encounters/{encounterId}/consults/pending-task")
    public Result<ConsultTaskVO> pendingTask(@PathVariable String encounterId) {
        return Result.ok(consultService.pendingTaskForEncounter(encounterId));
    }

    @GetMapping("/encounters/{encounterId}/consults/tasks")
    public Result<List<ConsultTaskVO>> listTasksForEncounter(@PathVariable String encounterId) {
        return Result.ok(consultService.listTasksForEncounter(encounterId));
    }

    @PostMapping("/encounters/{encounterId}/consults/sync")
    public Result<Map<String, Object>> syncEncounterConsults(@PathVariable String encounterId) {
        return Result.ok(consultService.syncFromHisForEncounter(encounterId));
    }

    @PostMapping("/encounters/{encounterId}/consults")
    public Result<ConsultRecordVO> submit(@PathVariable String encounterId,
                                          @Validated @RequestBody SubmitConsultRequest request,
                                          HttpServletRequest httpRequest) {
        return Result.ok(consultService.submitRecord(encounterId, request, httpRequest));
    }

    @GetMapping("/consults/{id}")
    public Result<ConsultRecordVO> detail(@PathVariable String id) {
        return Result.ok(consultService.getRecord(id));
    }

    @PostMapping("/consults/{id}/sign")
    public Result<ConsultRecordVO> sign(@PathVariable String id) {
        return Result.ok(consultService.signRecord(id));
    }

    @PostMapping("/consults/{id}/void")
    public Result<Void> voidRecord(@PathVariable String id) {
        consultService.voidRecord(id);
        return Result.ok();
    }

    @PostMapping("/consults/{id}/delete-draft")
    public Result<Void> deleteDraft(@PathVariable String id) {
        consultService.deleteDraftRecord(id);
        return Result.ok();
    }
}
