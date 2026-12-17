package com.nutrition.admin.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.nutrition.admin.common.BusinessException;
import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.entity.SysOrg;
import com.nutrition.admin.entity.SysRole;
import com.nutrition.admin.entity.SysUser;
import com.nutrition.admin.mapper.SysOrgMapper;
import com.nutrition.admin.mapper.SysRoleMapper;
import com.nutrition.admin.mapper.SysUserMapper;
import com.nutrition.admin.mapper.SysUserRoleMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

@Service
public class SysUserService {

    private final SysUserMapper userMapper;
    private final SysUserRoleMapper userRoleMapper;
    private final SysRoleMapper roleMapper;
    private final SysOrgMapper orgMapper;
    private final PasswordEncoder passwordEncoder;

    public SysUserService(SysUserMapper userMapper, SysUserRoleMapper userRoleMapper, SysRoleMapper roleMapper,
                          SysOrgMapper orgMapper, PasswordEncoder passwordEncoder) {
        this.userMapper = userMapper;
        this.userRoleMapper = userRoleMapper;
        this.roleMapper = roleMapper;
        this.orgMapper = orgMapper;
        this.passwordEncoder = passwordEncoder;
    }

    public PageResult<SysUser> page(int pageNum, int pageSize, String username, String realName) {
        LambdaQueryWrapper<SysUser> qw = new LambdaQueryWrapper<SysUser>();
        if (StringUtils.hasText(username)) {
            qw.like(SysUser::getUsername, username);
        }
        if (StringUtils.hasText(realName)) {
            qw.like(SysUser::getRealName, realName);
        }
        qw.orderByDesc(SysUser::getId);
        Page<SysUser> page = userMapper.selectPage(new Page<SysUser>(pageNum, pageSize), qw);
        for (SysUser user : page.getRecords()) {
            fillExtra(user);
            user.setPassword(null);
        }
        return new PageResult<SysUser>(page.getTotal(), page.getRecords());
    }

    public SysUser getById(Long id) {
        SysUser user = userMapper.selectById(id);
        if (user == null) {
            throw new BusinessException("用户不存在");
        }
        fillExtra(user);
        user.setPassword(null);
        return user;
    }

    @Transactional
    public void create(SysUser user) {
        Long count = userMapper.selectCount(new LambdaQueryWrapper<SysUser>().eq(SysUser::getUsername, user.getUsername()));
        if (count != null && count > 0) {
            throw new BusinessException("用户名已存在");
        }
        if (!StringUtils.hasText(user.getPassword())) {
            user.setPassword("123456");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        if (user.getStatus() == null) {
            user.setStatus(1);
        }
        user.setSyncFlag(0);
        userMapper.insert(user);
        saveRoles(user.getId(), user.getRoleIds());
    }

    @Transactional
    public void update(SysUser user) {
        SysUser db = userMapper.selectById(user.getId());
        if (db == null) {
            throw new BusinessException("用户不存在");
        }
        user.setPassword(null);
        user.setUsername(null);
        userMapper.updateById(user);
        if (user.getRoleIds() != null) {
            saveRoles(user.getId(), user.getRoleIds());
        }
    }

    public void delete(Long id) {
        if (id != null && id == 1L) {
            throw new BusinessException("不能删除系统管理员");
        }
        userRoleMapper.deleteByUserId(id);
        userMapper.deleteById(id);
    }

    @Transactional
    public int sync() {
        // 模拟从院方系统同步用户：若无同步用户则创建示例用户
        List<SysUser> synced = userMapper.selectList(new LambdaQueryWrapper<SysUser>().eq(SysUser::getSyncFlag, 1));
        if (!synced.isEmpty()) {
            return synced.size();
        }
        SysUser u = new SysUser();
        u.setUsername("his_doctor");
        u.setPassword(passwordEncoder.encode("123456"));
        u.setRealName("院方同步医生");
        u.setPhone("13911112222");
        u.setOrgId(2L);
        u.setStatus(1);
        u.setSyncFlag(1);
        userMapper.insert(u);
        userRoleMapper.insert(u.getId(), 2L);
        return 1;
    }

    private void saveRoles(Long userId, List<Long> roleIds) {
        userRoleMapper.deleteByUserId(userId);
        if (roleIds != null) {
            for (Long roleId : roleIds) {
                userRoleMapper.insert(userId, roleId);
            }
        }
    }

    private void fillExtra(SysUser user) {
        if (user.getOrgId() != null) {
            SysOrg org = orgMapper.selectById(user.getOrgId());
            if (org != null) {
                user.setOrgName(org.getOrgName());
            }
        }
        List<Long> roleIds = userRoleMapper.selectRoleIdsByUserId(user.getId());
        user.setRoleIds(roleIds);
        List<String> roleNames = new ArrayList<String>();
        if (roleIds != null && !roleIds.isEmpty()) {
            List<SysRole> roles = roleMapper.selectBatchIds(roleIds);
            for (SysRole role : roles) {
                roleNames.add(role.getRoleName());
            }
        }
        user.setRoleNames(roleNames);
    }
}