package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.dto.DeliveryWorkOrderVO;
import com.nutrition.clinic.dto.ExceptionNoteRequest;
import com.nutrition.clinic.dto.IdsRequest;
import com.nutrition.clinic.service.DeliveryService;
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
@RequestMapping("/v1/delivery")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @GetMapping("/orders")
    public Result<Map<String, Object>> orders(
            @RequestParam(required = false) String execFrom,
            @RequestParam(required = false) String execTo,
            @RequestParam(required = false) String deptName,
            @RequestParam(required = false) String wardName,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String hospNo,
            @RequestParam(required = false) String product,
            @RequestParam(required = false) String orderType,
            @RequestParam(required = false) String status) {
        return Result.ok(deliveryService.listOrders(
                execFrom, execTo, deptName, wardName, name, hospNo, product, orderType, status));
    }

    @PostMapping("/orders/confirm")
    public Result<Map<String, Object>> confirm(@RequestBody IdsRequest request) {
        return Result.ok(deliveryService.confirmOrders(request.getIds()));
    }

    @PostMapping("/work-orders")
    public Result<DeliveryWorkOrderVO> createWo(@RequestBody IdsRequest request, HttpServletRequest httpRequest) {
        return Result.ok(deliveryService.createWorkOrder(request.getIds(), httpRequest));
    }

    @GetMapping("/work-orders")
    public Result<Map<String, Object>> listWo(
            @RequestParam(required = false) String createdFrom,
            @RequestParam(required = false) String createdTo,
            @RequestParam(required = false) String execFrom,
            @RequestParam(required = false) String execTo,
            @RequestParam(required = false) String woNo,
            @RequestParam(required = false) String creator,
            @RequestParam(required = false) String status) {
        return Result.ok(deliveryService.listWorkOrders(
                createdFrom, createdTo, execFrom, execTo, woNo, creator, status));
    }

    @GetMapping("/work-orders/{id}")
    public Result<DeliveryWorkOrderVO> woDetail(@PathVariable String id) {
        return Result.ok(deliveryService.getWorkOrder(id));
    }

    @PostMapping("/work-orders/{id}/confirm")
    public Result<DeliveryWorkOrderVO> confirmWo(@PathVariable String id) {
        return Result.ok(deliveryService.confirmWorkOrder(id));
    }

    @PostMapping("/work-order-items/{itemId}/exception")
    public Result<DeliveryWorkOrderVO> markException(@PathVariable String itemId,
                                                     @RequestBody ExceptionNoteRequest request) {
        return Result.ok(deliveryService.markException(itemId, request == null ? null : request.getNote()));
    }
}
