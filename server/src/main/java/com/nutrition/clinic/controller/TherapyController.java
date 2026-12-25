package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.ClinicOrderVO;
import com.nutrition.clinic.dto.ClinicSettingVO;
import com.nutrition.clinic.dto.SubmitOrderRequest;
import com.nutrition.clinic.dto.SubmitSettingRequest;
import com.nutrition.clinic.service.TherapyService;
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
public class TherapyController {

    private final TherapyService therapyService;

    public TherapyController(TherapyService therapyService) {
        this.therapyService = therapyService;
    }

    @GetMapping("/products")
    public Result<List<Map<String, Object>>> products(@RequestParam(required = false) String category,
                                                      @RequestParam(required = false) String keyword) {
        return Result.ok(therapyService.listProducts(category, keyword));
    }

    @GetMapping("/products/search")
    public Result<Map<String, Object>> searchProducts(@RequestParam(required = false) String category,
                                                        @RequestParam(required = false) String keyword,
                                                        @RequestParam(required = false) Integer limit,
                                                        @RequestParam(required = false) Integer offset,
                                                        @RequestParam(required = false) String subCategory) {
        return Result.ok(therapyService.searchInventory(category, keyword, limit, offset, subCategory));
    }

    @GetMapping("/encounters/{encounterId}/settings")
    public Result<List<ClinicSettingVO>> settings(@PathVariable String encounterId) {
        return Result.ok(therapyService.listSettings(encounterId));
    }

    @GetMapping("/encounters/{encounterId}/settings/active")
    public Result<ClinicSettingVO> activeSetting(@PathVariable String encounterId) {
        return Result.ok(therapyService.activeSetting(encounterId));
    }

    @PostMapping("/encounters/{encounterId}/settings")
    public Result<ClinicSettingVO> submitSetting(@PathVariable String encounterId,
                                                 @Validated @RequestBody SubmitSettingRequest request,
                                                 HttpServletRequest httpRequest) {
        return Result.ok(therapyService.submitSetting(encounterId, request, httpRequest));
    }

    @PostMapping("/settings/{id}/stop")
    public Result<ClinicSettingVO> stopSetting(@PathVariable String id) {
        return Result.ok(therapyService.stopSetting(id));
    }

    @PostMapping("/settings/{id}/void")
    public Result<ClinicSettingVO> voidSetting(@PathVariable String id) {
        return Result.ok(therapyService.voidSetting(id));
    }

    @GetMapping("/encounters/{encounterId}/orders")
    public Result<List<ClinicOrderVO>> orders(@PathVariable String encounterId,
                                              @RequestParam(required = false) String orderType,
                                              @RequestParam(required = false) String category,
                                              @RequestParam(required = false) String status) {
        return Result.ok(therapyService.listOrders(encounterId, orderType, category, status));
    }

    @PostMapping("/encounters/{encounterId}/orders")
    public Result<ClinicOrderVO> submitOrder(@PathVariable String encounterId,
                                             @Validated @RequestBody SubmitOrderRequest request,
                                             HttpServletRequest httpRequest) {
        return Result.ok(therapyService.submitOrder(encounterId, request, httpRequest));
    }

    @GetMapping("/orders/{id}")
    public Result<ClinicOrderVO> orderDetail(@PathVariable String id) {
        return Result.ok(therapyService.getOrder(id));
    }

    @PostMapping("/orders/{id}/sign")
    public Result<ClinicOrderVO> sign(@PathVariable String id) {
        return Result.ok(therapyService.signOrder(id));
    }

    @PostMapping("/orders/{id}/void")
    public Result<Void> voidOrder(@PathVariable String id) {
        therapyService.voidOrder(id);
        return Result.ok();
    }

    @PostMapping("/orders/{id}/stop")
    public Result<Void> stopOrder(@PathVariable String id) {
        therapyService.stopOrder(id);
        return Result.ok();
    }
}
