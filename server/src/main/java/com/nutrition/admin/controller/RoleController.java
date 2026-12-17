package com.nutrition.admin.controller;

import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.common.Result;
import com.nutrition.admin.entity.SysRole;
import com.nutrition.admin.service.SysRoleService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/roles")
public class RoleController {

    private final SysRoleService roleService;

    public RoleController(SysRoleService roleService) {
        this.roleService = roleService;
    }

    @GetMapping
    public Result<PageResult<SysRole>> page(@RequestParam(defaultValue = "1") int pageNum,
                                            @RequestParam(defaultValue = "10") int pageSize,
                                            @RequestParam(required = false) String roleName) {
        return Result.ok(roleService.page(pageNum, pageSize, roleName));
    }

    @GetMapping("/all")
    public Result<List<SysRole>> all() {
        return Result.ok(roleService.listAll());
    }

    @PostMapping
    public Result<?> create(@RequestBody SysRole role) {
        roleService.create(role);
        return Result.ok();
    }

    @PutMapping
    public Result<?> update(@RequestBody SysRole role) {
        roleService.update(role);
        return Result.ok();
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        roleService.delete(id);
        return Result.ok();
    }
}