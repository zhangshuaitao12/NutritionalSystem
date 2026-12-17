package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.ExceptionNoteRequest;
import com.nutrition.clinic.dto.IdsRequest;
import com.nutrition.clinic.dto.PrepareWorkOrderVO;
import com.nutrition.clinic.service.PrepareService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.util.Map;

@RestController
@RequestMapping("/v1")
public class PrepareController {

    private final PrepareService prepareService;

    public PrepareController(PrepareService prepareService) {
        this.prepareService = prepareService;
    }

    @GetMapping("/prepare/orders")
    public Result<Map<String, Object>> orders(
            @RequestParam(required = false) String execFrom,
            @RequestParam(required = false) String execTo,
            @RequestParam(required = false) String formType,
            @RequestParam(required = false) String execMeal,
            @RequestParam(required = false) String deptName,
            @RequestParam(required = false) String wardName,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String hospNo,
            @RequestParam(required = false) String product,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String focus) {
        return Result.ok(prepareService.listOrders(
                execFrom, execTo, formType, execMeal, deptName, wardName, name, hospNo, product, status, focus));
    }

    @PostMapping("/prepare/orders/confirm")
    public Result<Map<String, Object>> confirmOrders(@RequestBody IdsRequest request) {
        return Result.ok(prepareService.confirmOrders(request.getIds()));
    }

    @PostMapping("/prepare/work-orders")
    public Result<PrepareWorkOrderVO> createWo(@RequestBody IdsRequest request, HttpServletRequest httpRequest) {
        return Result.ok(prepareService.createWorkOrder(request.getIds(), httpRequest));
    }

    @GetMapping("/prepare/work-orders")
    public Result<Map<String, Object>> listWo(
            @RequestParam(required = false) String createdFrom,
            @RequestParam(required = false) String createdTo,
            @RequestParam(required = false) String execFrom,
            @RequestParam(required = false) String execTo,
            @RequestParam(required = false) String woNo,
            @RequestParam(required = false) String creator,
            @RequestParam(required = false) String status) {
        return Result.ok(prepareService.listWorkOrders(createdFrom, createdTo, execFrom, execTo, woNo, creator, status));
    }

    @GetMapping("/prepare/work-orders/{id}")
    public Result<PrepareWorkOrderVO> woDetail(@PathVariable String id) {
        return Result.ok(prepareService.getWorkOrder(id));
    }

    @PostMapping("/prepare/work-orders/{id}/confirm")
    public Result<PrepareWorkOrderVO> confirmWo(@PathVariable String id) {
        return Result.ok(prepareService.confirmWorkOrder(id));
    }

    @PostMapping("/prepare/work-order-items/{itemId}/exception")
    public Result<PrepareWorkOrderVO> markException(@PathVariable String itemId,
                                                    @RequestBody ExceptionNoteRequest request) {
        return Result.ok(prepareService.markException(itemId, request == null ? null : request.getNote()));
    }
}
