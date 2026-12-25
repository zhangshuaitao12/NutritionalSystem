package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.service.ScreenReviewTaskService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/v1")
public class ScreenReviewTaskController {

    private final ScreenReviewTaskService screenReviewTaskService;

    public ScreenReviewTaskController(ScreenReviewTaskService screenReviewTaskService) {
        this.screenReviewTaskService = screenReviewTaskService;
    }

    @GetMapping("/screen-review/tasks")
    public Result<Map<String, Object>> list(
            @RequestParam(required = false, defaultValue = "pending") String range,
            @RequestParam(required = false) String taskType,
            @RequestParam(required = false) String hospNo,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String deptName) {
        return Result.ok(screenReviewTaskService.listTasks(range, taskType, hospNo, name, deptName));
    }

    @GetMapping("/screen-review/stats")
    public Result<Map<String, Integer>> stats() {
        return Result.ok(screenReviewTaskService.countStats());
    }
}