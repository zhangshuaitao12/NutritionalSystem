package com.nutrition.admin.controller;

import com.nutrition.admin.common.Result;
import com.nutrition.admin.entity.SysOrg;
import com.nutrition.admin.service.SysOrgService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orgs")
public class OrgController {

    private final SysOrgService orgService;

    public OrgController(SysOrgService orgService) {
        this.orgService = orgService;
    }

    @GetMapping("/tree")
    public Result<List<SysOrg>> tree(@RequestParam(required = false) String orgName) {
        return Result.ok(orgService.tree(orgName));
    }

    @GetMapping("/all")
    public Result<List<SysOrg>> all() {
        return Result.ok(orgService.listAll());
    }

    @PostMapping
    public Result<?> create(@RequestBody SysOrg org) {
        orgService.create(org);
        return Result.ok();
    }

    @PutMapping
    public Result<?> update(@RequestBody SysOrg org) {
        orgService.update(org);
        return Result.ok();
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        orgService.delete(id);
        return Result.ok();
    }

    @PostMapping("/sync")
    public Result<Integer> sync() {
        return Result.ok(orgService.sync());
    }
}