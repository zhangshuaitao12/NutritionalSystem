package com.nutrition.admin.controller;

import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.common.Result;
import com.nutrition.admin.entity.SysDictData;
import com.nutrition.admin.entity.SysDictType;
import com.nutrition.admin.service.DictService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/dicts")
public class DictController {

    private final DictService dictService;

    public DictController(DictService dictService) {
        this.dictService = dictService;
    }

    @GetMapping("/types")
    public Result<PageResult<SysDictType>> pageType(@RequestParam(defaultValue = "1") int pageNum,
                                                    @RequestParam(defaultValue = "10") int pageSize,
                                                    @RequestParam(required = false) String dictName) {
        return Result.ok(dictService.pageType(pageNum, pageSize, dictName));
    }

    @PostMapping("/types")
    public Result<?> createType(@RequestBody SysDictType type) {
        dictService.createType(type);
        return Result.ok();
    }

    @PutMapping("/types")
    public Result<?> updateType(@RequestBody SysDictType type) {
        dictService.updateType(type);
        return Result.ok();
    }

    @DeleteMapping("/types/{id}")
    public Result<?> deleteType(@PathVariable Long id) {
        dictService.deleteType(id);
        return Result.ok();
    }

    @GetMapping("/data")
    public Result<PageResult<SysDictData>> pageData(@RequestParam(defaultValue = "1") int pageNum,
                                                    @RequestParam(defaultValue = "10") int pageSize,
                                                    @RequestParam(required = false) String dictType) {
        return Result.ok(dictService.pageData(pageNum, pageSize, dictType));
    }

    @GetMapping("/data/{dictType}")
    public Result<List<SysDictData>> listByType(@PathVariable String dictType) {
        return Result.ok(dictService.listData(dictType));
    }

    @PostMapping("/data")
    public Result<?> createData(@RequestBody SysDictData data) {
        dictService.createData(data);
        return Result.ok();
    }

    @PutMapping("/data")
    public Result<?> updateData(@RequestBody SysDictData data) {
        dictService.updateData(data);
        return Result.ok();
    }

    @DeleteMapping("/data/{id}")
    public Result<?> deleteData(@PathVariable Long id) {
        dictService.deleteData(id);
        return Result.ok();
    }
}