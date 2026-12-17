package com.nutrition.admin.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.admin.common.BusinessException;
import com.nutrition.admin.entity.SysOrg;
import com.nutrition.admin.mapper.SysOrgMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class SysOrgService {

    private final SysOrgMapper orgMapper;

    public SysOrgService(SysOrgMapper orgMapper) {
        this.orgMapper = orgMapper;
    }

    public List<SysOrg> tree(String orgName) {
        LambdaQueryWrapper<SysOrg> qw = new LambdaQueryWrapper<SysOrg>().orderByAsc(SysOrg::getSort).orderByAsc(SysOrg::getId);
        if (StringUtils.hasText(orgName)) {
            qw.like(SysOrg::getOrgName, orgName);
        }
        List<SysOrg> list = orgMapper.selectList(qw);
        return buildTree(list);
    }

    public List<SysOrg> listAll() {
        return orgMapper.selectList(new LambdaQueryWrapper<SysOrg>().eq(SysOrg::getStatus, 1).orderByAsc(SysOrg::getSort));
    }

    public void create(SysOrg org) {
        if (org.getParentId() == null) {
            org.setParentId(0L);
        }
        if (org.getStatus() == null) {
            org.setStatus(1);
        }
        org.setSyncFlag(0);
        orgMapper.insert(org);
    }

    public void update(SysOrg org) {
        orgMapper.updateById(org);
    }

    public void delete(Long id) {
        Long child = orgMapper.selectCount(new LambdaQueryWrapper<SysOrg>().eq(SysOrg::getParentId, id));
        if (child != null && child > 0) {
            throw new BusinessException("请先删除子机构");
        }
        orgMapper.deleteById(id);
    }

    public int sync() {
        List<SysOrg> synced = orgMapper.selectList(new LambdaQueryWrapper<SysOrg>().eq(SysOrg::getSyncFlag, 1));
        if (!synced.isEmpty()) {
            return synced.size();
        }
        SysOrg org = new SysOrg();
        org.setParentId(1L);
        org.setOrgName("院方同步科室");
        org.setOrgCode("HIS-SYNC");
        org.setOrgType("DEPT");
        org.setSort(99);
        org.setStatus(1);
        org.setSyncFlag(1);
        orgMapper.insert(org);
        return 1;
    }

    private List<SysOrg> buildTree(List<SysOrg> list) {
        Map<Long, SysOrg> map = new HashMap<Long, SysOrg>();
        for (SysOrg org : list) {
            org.setChildren(new ArrayList<SysOrg>());
            map.put(org.getId(), org);
        }
        List<SysOrg> roots = new ArrayList<SysOrg>();
        for (SysOrg org : list) {
            Long pid = org.getParentId() == null ? 0L : org.getParentId();
            if (pid == 0L || !map.containsKey(pid)) {
                roots.add(org);
            } else {
                map.get(pid).getChildren().add(org);
            }
        }
        return roots;
    }
}