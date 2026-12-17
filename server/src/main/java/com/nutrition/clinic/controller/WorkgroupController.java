package com.nutrition.clinic.controller;

import com.nutrition.clinic.common.Result;
import com.nutrition.clinic.config.AuthInterceptor;
import com.nutrition.clinic.dto.SaveWorkGroupRequest;
import com.nutrition.clinic.dto.UserOptionVO;
import com.nutrition.clinic.dto.WorkGroupVO;
import com.nutrition.clinic.service.WorkgroupService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1/workgroups")
public class WorkgroupController {

    private final WorkgroupService workgroupService;

    public WorkgroupController(WorkgroupService workgroupService) {
        this.workgroupService = workgroupService;
    }

    @GetMapping
    public Result<List<WorkGroupVO>> list() {
        return Result.ok(workgroupService.listAll());
    }

    @GetMapping("/mine")
    public Result<List<WorkGroupVO>> mine(HttpServletRequest request) {
        String userId = (String) request.getAttribute(AuthInterceptor.ATTR_USER_ID);
        return Result.ok(workgroupService.listMine(userId));
    }

    @GetMapping("/users")
    public Result<List<UserOptionVO>> users() {
        return Result.ok(workgroupService.listUsers());
    }

    @GetMapping("/patients")
    public Result<Map<String, Object>> patients(
            HttpServletRequest request,
            @RequestParam(required = false) String groupId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String hospNo,
            @RequestParam(required = false) String deptName,
            @RequestParam(required = false) String wardName,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) String risk,
            @RequestParam(required = false) String treat,
            @RequestParam(required = false) String admitFrom,
            @RequestParam(required = false) String admitTo,
            @RequestParam(required = false) Boolean onlyStar,
            @RequestParam(required = false) Boolean onlyRound) {
        String userId = (String) request.getAttribute(AuthInterceptor.ATTR_USER_ID);
        return Result.ok(workgroupService.listPatients(
                userId, groupId, keyword, hospNo, deptName, wardName, tag, risk, treat,
                admitFrom, admitTo, onlyStar, onlyRound));
    }

    @GetMapping("/{id}")
    public Result<WorkGroupVO> detail(@PathVariable String id) {
        return Result.ok(workgroupService.getById(id));
    }

    @PostMapping
    public Result<WorkGroupVO> create(@Validated @RequestBody SaveWorkGroupRequest request) {
        return Result.ok(workgroupService.create(request));
    }

    @PutMapping("/{id}")
    public Result<WorkGroupVO> update(@PathVariable String id,
                                      @Validated @RequestBody SaveWorkGroupRequest request) {
        return Result.ok(workgroupService.update(id, request));
    }

    @PostMapping("/{id}/delete")
    public Result<Void> delete(@PathVariable String id) {
        workgroupService.delete(id);
        return Result.ok();
    }
}
