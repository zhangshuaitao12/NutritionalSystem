package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.scale.ScaleDefinitionDTO;
import com.nutrition.clinic.service.ScaleService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1/scales")
public class ScaleController {

    private final ScaleService scaleService;

    public ScaleController(ScaleService scaleService) {
        this.scaleService = scaleService;
    }

    @GetMapping
    public Result<List<Map<String, Object>>> list(@RequestParam(defaultValue = "screening") String bizType) {
        return Result.ok(scaleService.listCatalog(bizType));
    }

    @GetMapping("/{code}")
    public Result<ScaleDefinitionDTO> detail(@PathVariable String code) {
        return Result.ok(scaleService.getDefinition(code));
    }
}
