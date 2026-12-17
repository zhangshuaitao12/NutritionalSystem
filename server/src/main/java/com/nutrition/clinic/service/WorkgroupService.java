package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.SaveWorkGroupRequest;
import com.nutrition.clinic.dto.UserOptionVO;
import com.nutrition.clinic.dto.WorkGroupMemberVO;
import com.nutrition.clinic.dto.WorkGroupScopeVO;
import com.nutrition.clinic.dto.WorkGroupVO;
import com.nutrition.clinic.entity.AppUser;
import com.nutrition.clinic.entity.ClinicWorkGroup;
import com.nutrition.clinic.entity.ClinicWorkGroupMember;
import com.nutrition.clinic.entity.ClinicWorkGroupMemberScope;
import com.nutrition.clinic.entity.ClinicWorkGroupScope;
import com.nutrition.clinic.mapper.AppUserMapper;
import com.nutrition.clinic.mapper.ClinicWorkGroupMapper;
import com.nutrition.clinic.mapper.ClinicWorkGroupMemberMapper;
import com.nutrition.clinic.mapper.ClinicWorkGroupMemberScopeMapper;
import com.nutrition.clinic.mapper.ClinicWorkGroupScopeMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class WorkgroupService {

    private final ClinicWorkGroupMapper groupMapper;
    private final ClinicWorkGroupScopeMapper scopeMapper;
    private final ClinicWorkGroupMemberMapper memberMapper;
    private final ClinicWorkGroupMemberScopeMapper memberScopeMapper;
    private final AppUserMapper appUserMapper;
    private final EncounterService encounterService;

    public WorkgroupService(ClinicWorkGroupMapper groupMapper,
                            ClinicWorkGroupScopeMapper scopeMapper,
                            ClinicWorkGroupMemberMapper memberMapper,
                            ClinicWorkGroupMemberScopeMapper memberScopeMapper,
                            AppUserMapper appUserMapper,
                            EncounterService encounterService) {
        this.groupMapper = groupMapper;
        this.scopeMapper = scopeMapper;
        this.memberMapper = memberMapper;
        this.memberScopeMapper = memberScopeMapper;
        this.appUserMapper = appUserMapper;
        this.encounterService = encounterService;
    }

    public List<WorkGroupVO> listAll() {
        List<ClinicWorkGroup> groups = groupMapper.selectList(new LambdaQueryWrapper<ClinicWorkGroup>()
                .orderByAsc(ClinicWorkGroup::getName));
        return groups.stream().map(this::toVo).collect(Collectors.toList());
    }

    public List<WorkGroupVO> listMine(String userId) {
        List<ClinicWorkGroupMember> memberships = memberMapper.selectList(
                new LambdaQueryWrapper<ClinicWorkGroupMember>().eq(ClinicWorkGroupMember::getUserId, userId));
        if (memberships.isEmpty()) return Collections.emptyList();
        List<String> ids = memberships.stream().map(ClinicWorkGroupMember::getGroupId).distinct().collect(Collectors.toList());
        List<ClinicWorkGroup> groups = groupMapper.selectBatchIds(ids);
        return groups.stream()
                .filter(g -> Boolean.TRUE.equals(g.getEnabled()))
                .map(this::toVo)
                .collect(Collectors.toList());
    }

    public WorkGroupVO getById(String id) {
        ClinicWorkGroup g = groupMapper.selectById(id);
        if (g == null) throw new BusinessException(404, "工作组不存在");
        return toVo(g);
    }

    public List<UserOptionVO> listUsers() {
        List<AppUser> users = appUserMapper.selectList(new LambdaQueryWrapper<AppUser>()
                .eq(AppUser::getEnabled, true)
                .orderByAsc(AppUser::getDisplayName));
        List<UserOptionVO> list = new ArrayList<UserOptionVO>();
        for (AppUser u : users) {
            UserOptionVO vo = new UserOptionVO();
            vo.setId(u.getId());
            vo.setLoginId(u.getLoginId());
            vo.setDisplayName(u.getDisplayName());
            list.add(vo);
        }
        return list;
    }

    /**
     * 当前用户可见的工作组患者（可按 groupId 限定某一组）。
     * 范围 = 成员专属科室/病区；若无专属则用组级负责范围。
     */
    public Map<String, Object> listPatients(String userId, String groupId,
                                            String keyword, String hospNo, String deptName,
                                            String wardName, String tag, String risk, String treat,
                                            String admitFrom, String admitTo,
                                            Boolean onlyStar, Boolean onlyRound) {
        List<WorkGroupScopeVO> scopes = resolveUserScopes(userId, groupId);
        return encounterService.listInpatientsInScopes(
                scopes, keyword, hospNo, deptName, wardName, tag, risk, treat,
                admitFrom, admitTo, onlyStar, onlyRound);
    }

    @Transactional
    public WorkGroupVO create(SaveWorkGroupRequest req) {
        ClinicWorkGroup g = new ClinicWorkGroup();
        g.setId(UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        g.setName(req.getName().trim());
        g.setRemark(req.getRemark());
        g.setEnabled(req.getEnabled() == null ? true : req.getEnabled());
        groupMapper.insert(g);
        replaceChildren(g.getId(), req);
        return getById(g.getId());
    }

    @Transactional
    public WorkGroupVO update(String id, SaveWorkGroupRequest req) {
        ClinicWorkGroup g = groupMapper.selectById(id);
        if (g == null) throw new BusinessException(404, "工作组不存在");
        g.setName(req.getName().trim());
        g.setRemark(req.getRemark());
        g.setEnabled(req.getEnabled() == null ? true : req.getEnabled());
        groupMapper.updateById(g);
        replaceChildren(id, req);
        return getById(id);
    }

    @Transactional
    public void delete(String id) {
        ClinicWorkGroup g = groupMapper.selectById(id);
        if (g == null) throw new BusinessException(404, "工作组不存在");
        clearChildren(id);
        groupMapper.deleteById(id);
    }

    private void replaceChildren(String groupId, SaveWorkGroupRequest req) {
        clearChildren(groupId);
        List<WorkGroupScopeVO> scopes = req.getScopes() == null ? Collections.<WorkGroupScopeVO>emptyList() : req.getScopes();
        for (WorkGroupScopeVO s : scopes) {
            if (s == null || !StringUtils.hasText(s.getDeptName())) continue;
            ClinicWorkGroupScope row = new ClinicWorkGroupScope();
            row.setId(UUID.randomUUID().toString().replace("-", "").substring(0, 16));
            row.setGroupId(groupId);
            row.setDeptName(s.getDeptName().trim());
            row.setWardName(StringUtils.hasText(s.getWardName()) ? s.getWardName().trim() : null);
            scopeMapper.insert(row);
        }
        List<WorkGroupMemberVO> members = req.getMembers() == null ? Collections.<WorkGroupMemberVO>emptyList() : req.getMembers();
        Map<String, Boolean> seen = new HashMap<String, Boolean>();
        for (WorkGroupMemberVO m : members) {
            if (m == null || !StringUtils.hasText(m.getUserId())) continue;
            if (seen.containsKey(m.getUserId())) continue;
            seen.put(m.getUserId(), true);
            AppUser user = appUserMapper.selectById(m.getUserId());
            if (user == null) continue;
            ClinicWorkGroupMember mem = new ClinicWorkGroupMember();
            mem.setId(UUID.randomUUID().toString().replace("-", "").substring(0, 16));
            mem.setGroupId(groupId);
            mem.setUserId(user.getId());
            memberMapper.insert(mem);
            List<WorkGroupScopeVO> mScopes = m.getScopes() == null ? Collections.<WorkGroupScopeVO>emptyList() : m.getScopes();
            for (WorkGroupScopeVO s : mScopes) {
                if (s == null || !StringUtils.hasText(s.getDeptName())) continue;
                ClinicWorkGroupMemberScope ms = new ClinicWorkGroupMemberScope();
                ms.setId(UUID.randomUUID().toString().replace("-", "").substring(0, 16));
                ms.setMemberId(mem.getId());
                ms.setDeptName(s.getDeptName().trim());
                ms.setWardName(StringUtils.hasText(s.getWardName()) ? s.getWardName().trim() : null);
                memberScopeMapper.insert(ms);
            }
        }
    }

    private void clearChildren(String groupId) {
        List<ClinicWorkGroupMember> members = memberMapper.selectList(
                new LambdaQueryWrapper<ClinicWorkGroupMember>().eq(ClinicWorkGroupMember::getGroupId, groupId));
        for (ClinicWorkGroupMember m : members) {
            memberScopeMapper.delete(new LambdaQueryWrapper<ClinicWorkGroupMemberScope>()
                    .eq(ClinicWorkGroupMemberScope::getMemberId, m.getId()));
        }
        memberMapper.delete(new LambdaQueryWrapper<ClinicWorkGroupMember>().eq(ClinicWorkGroupMember::getGroupId, groupId));
        scopeMapper.delete(new LambdaQueryWrapper<ClinicWorkGroupScope>().eq(ClinicWorkGroupScope::getGroupId, groupId));
    }

    private List<WorkGroupScopeVO> resolveUserScopes(String userId, String groupId) {
        LambdaQueryWrapper<ClinicWorkGroupMember> mq = new LambdaQueryWrapper<ClinicWorkGroupMember>()
                .eq(ClinicWorkGroupMember::getUserId, userId);
        if (StringUtils.hasText(groupId)) {
            mq.eq(ClinicWorkGroupMember::getGroupId, groupId.trim());
        }
        List<ClinicWorkGroupMember> memberships = memberMapper.selectList(mq);
        if (memberships.isEmpty()) return Collections.emptyList();

        Map<String, WorkGroupScopeVO> uniq = new LinkedHashMap<String, WorkGroupScopeVO>();
        for (ClinicWorkGroupMember mem : memberships) {
            ClinicWorkGroup g = groupMapper.selectById(mem.getGroupId());
            if (g == null || !Boolean.TRUE.equals(g.getEnabled())) continue;

            List<ClinicWorkGroupMemberScope> memberScopes = memberScopeMapper.selectList(
                    new LambdaQueryWrapper<ClinicWorkGroupMemberScope>()
                            .eq(ClinicWorkGroupMemberScope::getMemberId, mem.getId()));
            if (!memberScopes.isEmpty()) {
                for (ClinicWorkGroupMemberScope s : memberScopes) {
                    putScope(uniq, s.getDeptName(), s.getWardName());
                }
            } else {
                List<ClinicWorkGroupScope> groupScopes = scopeMapper.selectList(
                        new LambdaQueryWrapper<ClinicWorkGroupScope>()
                                .eq(ClinicWorkGroupScope::getGroupId, mem.getGroupId()));
                for (ClinicWorkGroupScope s : groupScopes) {
                    putScope(uniq, s.getDeptName(), s.getWardName());
                }
            }
        }
        return new ArrayList<WorkGroupScopeVO>(uniq.values());
    }

    private void putScope(Map<String, WorkGroupScopeVO> uniq, String dept, String ward) {
        if (!StringUtils.hasText(dept)) return;
        String key = dept.trim() + "|" + (StringUtils.hasText(ward) ? ward.trim() : "*");
        if (uniq.containsKey(key)) return;
        WorkGroupScopeVO vo = new WorkGroupScopeVO();
        vo.setDeptName(dept.trim());
        vo.setWardName(StringUtils.hasText(ward) ? ward.trim() : null);
        uniq.put(key, vo);
    }

    private WorkGroupVO toVo(ClinicWorkGroup g) {
        WorkGroupVO vo = new WorkGroupVO();
        vo.setId(g.getId());
        vo.setName(g.getName());
        vo.setRemark(g.getRemark());
        vo.setEnabled(g.getEnabled());

        List<ClinicWorkGroupScope> scopes = scopeMapper.selectList(
                new LambdaQueryWrapper<ClinicWorkGroupScope>().eq(ClinicWorkGroupScope::getGroupId, g.getId()));
        List<WorkGroupScopeVO> scopeVos = new ArrayList<WorkGroupScopeVO>();
        for (ClinicWorkGroupScope s : scopes) {
            WorkGroupScopeVO sv = new WorkGroupScopeVO();
            sv.setDeptName(s.getDeptName());
            sv.setWardName(s.getWardName());
            scopeVos.add(sv);
        }
        vo.setScopes(scopeVos);

        List<ClinicWorkGroupMember> members = memberMapper.selectList(
                new LambdaQueryWrapper<ClinicWorkGroupMember>().eq(ClinicWorkGroupMember::getGroupId, g.getId()));
        List<WorkGroupMemberVO> memberVos = new ArrayList<WorkGroupMemberVO>();
        for (ClinicWorkGroupMember m : members) {
            WorkGroupMemberVO mv = new WorkGroupMemberVO();
            mv.setId(m.getId());
            mv.setUserId(m.getUserId());
            AppUser u = appUserMapper.selectById(m.getUserId());
            if (u != null) {
                mv.setLoginId(u.getLoginId());
                mv.setDisplayName(u.getDisplayName());
            }
            List<ClinicWorkGroupMemberScope> mScopes = memberScopeMapper.selectList(
                    new LambdaQueryWrapper<ClinicWorkGroupMemberScope>()
                            .eq(ClinicWorkGroupMemberScope::getMemberId, m.getId()));
            List<WorkGroupScopeVO> ms = new ArrayList<WorkGroupScopeVO>();
            for (ClinicWorkGroupMemberScope s : mScopes) {
                WorkGroupScopeVO sv = new WorkGroupScopeVO();
                sv.setDeptName(s.getDeptName());
                sv.setWardName(s.getWardName());
                ms.add(sv);
            }
            mv.setScopes(ms);
            memberVos.add(mv);
        }
        vo.setMembers(memberVos);
        return vo;
    }
}
