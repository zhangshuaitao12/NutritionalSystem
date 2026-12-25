package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.SaveTherapyTemplateRequest;
import com.nutrition.clinic.dto.TherapyTemplateVO;
import com.nutrition.clinic.service.TherapyTemplateService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.util.List;

@RestController
@RequestMapping("/v1/therapy-templates")
public class TherapyTemplateController {

    private final TherapyTemplateService templateService;

    public TherapyTemplateController(TherapyTemplateService templateService) {
        this.templateService = templateService;
    }

    @GetMapping
    public Result<List<TherapyTemplateVO>> list(@RequestParam(required = false) String orderCategory,
                                                 @RequestParam(required = false) String scope,
                                                 HttpServletRequest request) {
        String userId = (String) request.getAttribute(AuthInterceptor.ATTR_USER_ID);
        return Result.ok(templateService.listTemplates(orderCategory, scope, userId));
    }

    @PostMapping
    public Result<TherapyTemplateVO> save(@Validated @RequestBody SaveTherapyTemplateRequest body,
                                          HttpServletRequest request) {
        String userId = (String) request.getAttribute(AuthInterceptor.ATTR_USER_ID);
        return Result.ok(templateService.savePersonal(body, userId));
    }
}