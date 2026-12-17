package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.ScreeningRecordVO;
import com.nutrition.clinic.dto.SubmitScreeningRequest;
import com.nutrition.clinic.service.ScreeningService;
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
public class ScreeningController {

    private final ScreeningService screeningService;

    public ScreeningController(ScreeningService screeningService) {
        this.screeningService = screeningService;
    }

    @GetMapping("/encounters/{encounterId}/screenings")
    public Result<List<ScreeningRecordVO>> list(@PathVariable String encounterId) {
        return Result.ok(screeningService.listByEncounter(encounterId));
    }

    @PostMapping("/encounters/{encounterId}/screenings")
    public Result<ScreeningRecordVO> submit(@PathVariable String encounterId,
                                            @Validated @RequestBody SubmitScreeningRequest request,
                                            HttpServletRequest httpRequest) {
        return Result.ok(screeningService.submit(encounterId, request, httpRequest));
    }

    @GetMapping("/screenings/{id}")
    public Result<ScreeningRecordVO> detail(@PathVariable String id) {
        return Result.ok(screeningService.getById(id));
    }

    @PostMapping("/screenings/{id}/sign")
    public Result<ScreeningRecordVO> sign(@PathVariable String id) {
        return Result.ok(screeningService.sign(id));
    }

    @PostMapping("/screenings/{id}/void")
    public Result<Void> voidRecord(@PathVariable String id) {
        screeningService.voidRecord(id);
        return Result.ok();
    }

    @PostMapping("/encounters/{encounterId}/screenings/sync")
    public Result<Map<String, Object>> sync(@PathVariable String encounterId) {
        return Result.ok(screeningService.syncFromHis(encounterId));
    }
}
