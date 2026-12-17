package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.MonitorDashboardVO;
import com.nutrition.clinic.service.MonitorService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1")
public class MonitorController {

    private final MonitorService monitorService;

    public MonitorController(MonitorService monitorService) {
        this.monitorService = monitorService;
    }

    @GetMapping("/encounters/{encounterId}/monitor")
    public Result<MonitorDashboardVO> dashboard(@PathVariable String encounterId) {
        return Result.ok(monitorService.dashboard(encounterId));
    }
}
