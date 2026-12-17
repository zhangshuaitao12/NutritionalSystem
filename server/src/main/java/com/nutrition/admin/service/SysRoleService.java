package com.nutrition.admin.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.nutrition.admin.common.BusinessException;
import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.entity.SysRole;
import com.nutrition.admin.mapper.SysRoleMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class SysRoleService {

    private final SysRoleMapper roleMapper;

    public SysRoleService(SysRoleMapper roleMapper) {
        this.roleMapper = roleMapper;
    }

    public PageResult<SysRole> page(int pageNum, int pageSize, String roleName) {
        LambdaQueryWrapper<SysRole> qw = new LambdaQueryWrapper<SysRole>();
        if (StringUtils.hasText(roleName)) {
            qw.like(SysRole::getRoleName, roleName);
        }
        qw.orderByDesc(SysRole::getId);
        Page<SysRole> page = roleMapper.selectPage(new Page<SysRole>(pageNum, pageSize), qw);
        return new PageResult<SysRole>(page.getTotal(), page.getRecords());
    }

    public List<SysRole> listAll() {
        return roleMapper.selectList(new LambdaQueryWrapper<SysRole>().eq(SysRole::getStatus, 1).orderByAsc(SysRole::getId));
    }

    public void create(SysRole role) {
        Long count = roleMapper.selectCount(new LambdaQueryWrapper<SysRole>().eq(SysRole::getRoleCode, role.getRoleCode()));
        if (count != null && count > 0) {
            throw new BusinessException("角色编码已存在");
        }
        if (role.getStatus() == null) {
            role.setStatus(1);
        }
        roleMapper.insert(role);
    }

    public void update(SysRole role) {
        roleMapper.updateById(role);
    }

    public void delete(Long id) {
        if (id != null && id == 1L) {
            throw new BusinessException("不能删除管理员角色");
        }
        roleMapper.deleteById(id);
    }
}