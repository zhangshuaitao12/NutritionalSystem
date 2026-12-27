package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.EduRecordVO;
import com.nutrition.clinic.dto.EduTemplateVO;
import com.nutrition.clinic.dto.SubmitEduRequest;
import com.nutrition.clinic.service.EducationService;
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

@RestController
@RequestMapping("/v1")
public class EducationController {

    private final EducationService educationService;

    public EducationController(EducationService educationService) {
        this.educationService = educationService;
    }

    @GetMapping("/edu/templates")
    public Result<List<EduTemplateVO>> templates(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String scope,
            @RequestParam(required = false) String eduType) {
        return Result.ok(educationService.listTemplates(keyword, scope, eduType));
    }

    @GetMapping("/encounters/{encounterId}/edu")
    public Result<List<EduRecordVO>> list(@PathVariable String encounterId) {
        return Result.ok(educationService.listByEncounter(encounterId));
    }

    @PostMapping("/encounters/{encounterId}/edu")
    public Result<EduRecordVO> submit(@PathVariable String encounterId,
                                      @Validated @RequestBody SubmitEduRequest request,
                                      HttpServletRequest httpRequest) {
        return Result.ok(educationService.submit(encounterId, request, httpRequest));
    }

    @GetMapping("/edu/{id}")
    public Result<EduRecordVO> detail(@PathVariable String id) {
        return Result.ok(educationService.getById(id));
    }

    @PostMapping("/edu/{id}/void")
    public Result<Void> voidRecord(@PathVariable String id) {
        educationService.voidRecord(id);
        return Result.ok();
    }
}
