package com.nutrition.admin.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.entity.Approval;
import com.nutrition.admin.mapper.ApprovalMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class ApprovalService {

    private final ApprovalMapper approvalMapper;

    public ApprovalService(ApprovalMapper approvalMapper) {
        this.approvalMapper = approvalMapper;
    }

    public PageResult<Approval> page(int pageNum, int pageSize, String approvalType, String status, String title) {
        LambdaQueryWrapper<Approval> qw = new LambdaQueryWrapper<Approval>();
        if (StringUtils.hasText(approvalType)) {
            qw.eq(Approval::getApprovalType, approvalType);
        }
        if (StringUtils.hasText(status)) {
            qw.eq(Approval::getStatus, status);
        }
        if (StringUtils.hasText(title)) {
            qw.like(Approval::getTitle, title);
        }
        qw.orderByDesc(Approval::getId);
        Page<Approval> page = approvalMapper.selectPage(new Page<Approval>(pageNum, pageSize), qw);
        return new PageResult<Approval>(page.getTotal(), page.getRecords());
    }

    public void create(Approval approval) {
        if (!StringUtils.hasText(approval.getStatus())) {
            approval.setStatus("PENDING");
        }
        approvalMapper.insert(approval);
    }

    public void update(Approval approval) {
        approvalMapper.updateById(approval);
    }

    public void delete(Long id) {
        approvalMapper.deleteById(id);
    }
}