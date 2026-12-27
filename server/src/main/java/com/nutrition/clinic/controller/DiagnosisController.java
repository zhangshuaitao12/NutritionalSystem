package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.ClinicDiagnosisVO;
import com.nutrition.clinic.dto.SubmitDiagnosisRequest;
import com.nutrition.clinic.service.DiagnosisService;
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
public class DiagnosisController {

    private final DiagnosisService diagnosisService;

    public DiagnosisController(DiagnosisService diagnosisService) {
        this.diagnosisService = diagnosisService;
    }

    @GetMapping("/diagnosis-dict")
    public Result<List<Map<String, Object>>> dict(@RequestParam(required = false) String keyword,
                                                  @RequestParam(required = false) String category) {
        return Result.ok(diagnosisService.listDict(keyword, category));
    }

    @GetMapping("/diagnosis-dict/categories")
    public Result<List<String>> categories() {
        return Result.ok(diagnosisService.listCategories());
    }

    @GetMapping("/diagnosis-templates")
    public Result<List<Map<String, Object>>> templates() {
        return Result.ok(diagnosisService.listTemplates());
    }

    @GetMapping("/encounters/{encounterId}/diagnoses")
    public Result<List<ClinicDiagnosisVO>> list(@PathVariable String encounterId) {
        return Result.ok(diagnosisService.listByEncounter(encounterId));
    }

    @PostMapping("/encounters/{encounterId}/diagnoses")
    public Result<ClinicDiagnosisVO> submit(@PathVariable String encounterId,
                                            @Validated @RequestBody SubmitDiagnosisRequest request,
                                            HttpServletRequest httpRequest) {
        return Result.ok(diagnosisService.submit(encounterId, request, httpRequest));
    }

    @GetMapping("/encounters/{encounterId}/clinical-snippets")
    public Result<Map<String, Object>> snippets(@PathVariable String encounterId) {
        return Result.ok(diagnosisService.clinicalSnippets(encounterId));
    }

    @GetMapping("/diagnoses/{id}")
    public Result<ClinicDiagnosisVO> detail(@PathVariable String id) {
        return Result.ok(diagnosisService.getById(id));
    }

    @PostMapping("/diagnoses/{id}/sign")
    public Result<ClinicDiagnosisVO> sign(@PathVariable String id) {
        return Result.ok(diagnosisService.sign(id));
    }

    @PostMapping("/diagnoses/{id}/void")
    public Result<Void> voidRecord(@PathVariable String id) {
        diagnosisService.voidRecord(id);
        return Result.ok();
    }
}
