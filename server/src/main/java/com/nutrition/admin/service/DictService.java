package com.nutrition.admin.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.nutrition.admin.common.BusinessException;
import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.entity.SysDictData;
import com.nutrition.admin.entity.SysDictType;
import com.nutrition.admin.mapper.SysDictDataMapper;
import com.nutrition.admin.mapper.SysDictTypeMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class DictService {

    private final SysDictTypeMapper dictTypeMapper;
    private final SysDictDataMapper dictDataMapper;

    public DictService(SysDictTypeMapper dictTypeMapper, SysDictDataMapper dictDataMapper) {
        this.dictTypeMapper = dictTypeMapper;
        this.dictDataMapper = dictDataMapper;
    }

    public PageResult<SysDictType> pageType(int pageNum, int pageSize, String dictName) {
        LambdaQueryWrapper<SysDictType> qw = new LambdaQueryWrapper<SysDictType>();
        if (StringUtils.hasText(dictName)) {
            qw.like(SysDictType::getDictName, dictName);
        }
        qw.orderByDesc(SysDictType::getId);
        Page<SysDictType> page = dictTypeMapper.selectPage(new Page<SysDictType>(pageNum, pageSize), qw);
        return new PageResult<SysDictType>(page.getTotal(), page.getRecords());
    }

    public void createType(SysDictType type) {
        Long count = dictTypeMapper.selectCount(new LambdaQueryWrapper<SysDictType>().eq(SysDictType::getDictType, type.getDictType()));
        if (count != null && count > 0) {
            throw new BusinessException("字典类型已存在");
        }
        if (type.getStatus() == null) {
            type.setStatus(1);
        }
        dictTypeMapper.insert(type);
    }

    public void updateType(SysDictType type) {
        dictTypeMapper.updateById(type);
    }

    public void deleteType(Long id) {
        SysDictType type = dictTypeMapper.selectById(id);
        if (type != null) {
            dictDataMapper.delete(new LambdaQueryWrapper<SysDictData>().eq(SysDictData::getDictType, type.getDictType()));
        }
        dictTypeMapper.deleteById(id);
    }

    public List<SysDictData> listData(String dictType) {
        return dictDataMapper.selectList(new LambdaQueryWrapper<SysDictData>()
                .eq(SysDictData::getDictType, dictType)
                .eq(SysDictData::getStatus, 1)
                .orderByAsc(SysDictData::getSort));
    }

    public PageResult<SysDictData> pageData(int pageNum, int pageSize, String dictType) {
        LambdaQueryWrapper<SysDictData> qw = new LambdaQueryWrapper<SysDictData>();
        if (StringUtils.hasText(dictType)) {
            qw.eq(SysDictData::getDictType, dictType);
        }
        qw.orderByAsc(SysDictData::getSort).orderByDesc(SysDictData::getId);
        Page<SysDictData> page = dictDataMapper.selectPage(new Page<SysDictData>(pageNum, pageSize), qw);
        return new PageResult<SysDictData>(page.getTotal(), page.getRecords());
    }

    public void createData(SysDictData data) {
        if (data.getStatus() == null) {
            data.setStatus(1);
        }
        if (data.getSort() == null) {
            data.setSort(0);
        }
        dictDataMapper.insert(data);
    }

    public void updateData(SysDictData data) {
        dictDataMapper.updateById(data);
    }

    public void deleteData(Long id) {
        dictDataMapper.deleteById(id);
    }
}