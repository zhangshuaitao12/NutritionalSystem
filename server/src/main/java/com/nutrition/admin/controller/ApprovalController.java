package com.nutrition.admin.controller;

import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.common.Result;
import com.nutrition.admin.entity.Approval;
import com.nutrition.admin.service.ApprovalService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/approvals")
public class ApprovalController {

    private final ApprovalService approvalService;

    public ApprovalController(ApprovalService approvalService) {
        this.approvalService = approvalService;
    }

    @GetMapping
    public Result<PageResult<Approval>> page(@RequestParam(defaultValue = "1") int pageNum,
                                             @RequestParam(defaultValue = "10") int pageSize,
                                             @RequestParam(required = false) String approvalType,
                                             @RequestParam(required = false) String status,
                                             @RequestParam(required = false) String title) {
        return Result.ok(approvalService.page(pageNum, pageSize, approvalType, status, title));
    }

    @PostMapping
    public Result<?> create(@RequestBody Approval approval) {
        approvalService.create(approval);
        return Result.ok();
    }

    @PutMapping
    public Result<?> update(@RequestBody Approval approval) {
        approvalService.update(approval);
        return Result.ok();
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        approvalService.delete(id);
        return Result.ok();
    }
}