package com.nutrition.admin.controller;

import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.common.Result;
import com.nutrition.admin.entity.SysUser;
import com.nutrition.admin.service.SysUserService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
public class UserController {

    private final SysUserService userService;

    public UserController(SysUserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public Result<PageResult<SysUser>> page(@RequestParam(defaultValue = "1") int pageNum,
                                            @RequestParam(defaultValue = "10") int pageSize,
                                            @RequestParam(required = false) String username,
                                            @RequestParam(required = false) String realName) {
        return Result.ok(userService.page(pageNum, pageSize, username, realName));
    }

    @GetMapping("/{id}")
    public Result<SysUser> detail(@PathVariable Long id) {
        return Result.ok(userService.getById(id));
    }

    @PostMapping
    public Result<?> create(@RequestBody SysUser user) {
        userService.create(user);
        return Result.ok();
    }

    @PutMapping
    public Result<?> update(@RequestBody SysUser user) {
        userService.update(user);
        return Result.ok();
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        userService.delete(id);
        return Result.ok();
    }

    @PostMapping("/sync")
    public Result<Integer> sync() {
        return Result.ok(userService.sync());
    }
}