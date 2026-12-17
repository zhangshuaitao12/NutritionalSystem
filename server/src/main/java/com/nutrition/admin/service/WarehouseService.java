package com.nutrition.admin.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.entity.Warehouse;
import com.nutrition.admin.mapper.WarehouseMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class WarehouseService {

    private final WarehouseMapper warehouseMapper;

    public WarehouseService(WarehouseMapper warehouseMapper) {
        this.warehouseMapper = warehouseMapper;
    }

    public PageResult<Warehouse> page(int pageNum, int pageSize, String campusName, String warehouseName) {
        LambdaQueryWrapper<Warehouse> qw = new LambdaQueryWrapper<Warehouse>();
        if (StringUtils.hasText(campusName)) {
            qw.like(Warehouse::getCampusName, campusName);
        }
        if (StringUtils.hasText(warehouseName)) {
            qw.like(Warehouse::getWarehouseName, warehouseName);
        }
        qw.orderByDesc(Warehouse::getId);
        Page<Warehouse> page = warehouseMapper.selectPage(new Page<Warehouse>(pageNum, pageSize), qw);
        return new PageResult<Warehouse>(page.getTotal(), page.getRecords());
    }

    public void create(Warehouse warehouse) {
        if (warehouse.getStatus() == null) {
            warehouse.setStatus(1);
        }
        warehouseMapper.insert(warehouse);
    }

    public void update(Warehouse warehouse) {
        warehouseMapper.updateById(warehouse);
    }

    public void delete(Long id) {
        warehouseMapper.deleteById(id);
    }
}