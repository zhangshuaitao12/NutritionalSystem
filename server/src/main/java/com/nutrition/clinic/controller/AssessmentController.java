package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.AssessmentRecordVO;
import com.nutrition.clinic.dto.SubmitAssessmentRequest;
import com.nutrition.clinic.service.AssessmentService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1")
public class AssessmentController {

    private final AssessmentService assessmentService;

    public AssessmentController(AssessmentService assessmentService) {
        this.assessmentService = assessmentService;
    }

    @GetMapping("/encounters/{encounterId}/assessments")
    public Result<List<AssessmentRecordVO>> list(@PathVariable String encounterId) {
        return Result.ok(assessmentService.listByEncounter(encounterId));
    }

    @PostMapping("/encounters/{encounterId}/assessments")
    public Result<AssessmentRecordVO> submit(@PathVariable String encounterId,
                                             @Validated @RequestBody SubmitAssessmentRequest request,
                                             HttpServletRequest httpRequest) {
        return Result.ok(assessmentService.submit(encounterId, request, httpRequest));
    }

    @GetMapping("/assessments/{id}")
    public Result<AssessmentRecordVO> detail(@PathVariable String id) {
        return Result.ok(assessmentService.getById(id));
    }

    @PostMapping("/assessments/{id}/sign")
    public Result<AssessmentRecordVO> sign(@PathVariable String id) {
        return Result.ok(assessmentService.sign(id));
    }

    @PostMapping("/assessments/{id}/void")
    public Result<Void> voidRecord(@PathVariable String id) {
        assessmentService.voidRecord(id);
        return Result.ok();
    }

    @PostMapping("/encounters/{encounterId}/assessments/sync")
    public Result<Map<String, Object>> sync(@PathVariable String encounterId) {
        return Result.ok(assessmentService.syncFromHis(encounterId));
    }
}
