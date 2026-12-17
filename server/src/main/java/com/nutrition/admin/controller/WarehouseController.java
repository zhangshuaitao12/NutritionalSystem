package com.nutrition.admin.controller;

import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.common.Result;
import com.nutrition.admin.entity.Warehouse;
import com.nutrition.admin.service.WarehouseService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/warehouses")
public class WarehouseController {

    private final WarehouseService warehouseService;

    public WarehouseController(WarehouseService warehouseService) {
        this.warehouseService = warehouseService;
    }

    @GetMapping
    public Result<PageResult<Warehouse>> page(@RequestParam(defaultValue = "1") int pageNum,
                                              @RequestParam(defaultValue = "10") int pageSize,
                                              @RequestParam(required = false) String campusName,
                                              @RequestParam(required = false) String warehouseName) {
        return Result.ok(warehouseService.page(pageNum, pageSize, campusName, warehouseName));
    }

    @PostMapping
    public Result<?> create(@RequestBody Warehouse warehouse) {
        warehouseService.create(warehouse);
        return Result.ok();
    }

    @PutMapping
    public Result<?> update(@RequestBody Warehouse warehouse) {
        warehouseService.update(warehouse);
        return Result.ok();
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        warehouseService.delete(id);
        return Result.ok();
    }
}