package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.dto.EncounterVO;
import com.nutrition.clinic.dto.WorkbenchStatsVO;
import com.nutrition.clinic.entity.ClinicDeliveryOrder;
import com.nutrition.clinic.entity.ClinicPrepareOrder;
import com.nutrition.clinic.entity.Encounter;
import com.nutrition.clinic.mapper.ClinicDeliveryOrderMapper;
import com.nutrition.clinic.mapper.ClinicPrepareOrderMapper;
import com.nutrition.clinic.mapper.EncounterMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.nutrition.clinic.config.AuthInterceptor;

import javax.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class WorkbenchService {

    private final EncounterMapper encounterMapper;
    private final EncounterService encounterService;
    private final RoundService roundService;
    private final ConsultService consultService;
    private final ClinicPrepareOrderMapper prepareOrderMapper;
    private final ClinicDeliveryOrderMapper deliveryOrderMapper;
    private final ScreenReviewTaskService screenReviewTaskService;

    public WorkbenchService(EncounterMapper encounterMapper,
                            EncounterService encounterService,
                            RoundService roundService,
                            ConsultService consultService,
                            ClinicPrepareOrderMapper prepareOrderMapper,
                            ClinicDeliveryOrderMapper deliveryOrderMapper,
                            ScreenReviewTaskService screenReviewTaskService) {
        this.encounterMapper = encounterMapper;
        this.encounterService = encounterService;
        this.roundService = roundService;
        this.consultService = consultService;
        this.prepareOrderMapper = prepareOrderMapper;
        this.deliveryOrderMapper = deliveryOrderMapper;
        this.screenReviewTaskService = screenReviewTaskService;
    }

    public WorkbenchStatsVO stats() {
        return stats("self");
    }

    public WorkbenchStatsVO stats(String owner) {
        WorkbenchStatsVO vo = new WorkbenchStatsVO();

        long inpatient = encounterMapper.selectCount(new LambdaQueryWrapper<Encounter>()
                .eq(Encounter::getStatus, "inpatient"));
        vo.setInpatientCount((int) inpatient);

        List<Encounter> wbRows = encounterMapper.selectList(new LambdaQueryWrapper<Encounter>()
                .eq(Encounter::getStatus, "inpatient")
                .eq(Encounter::getInWorkbench, true)
                .orderByDesc(Encounter::getAdmitDate));

        String displayName = currentDisplayName();
        String scope = StringUtils.hasText(owner) ? owner.trim() : "self";
        List<Encounter> scoped = new ArrayList<Encounter>();
        for (Encounter e : wbRows) {
            if ("all".equals(scope)) {
                scoped.add(e);
            } else if ("dept".equals(scope)) {
                // 演示：科室范围 = 全部工作台患者（完整科室权限需院方主数据）
                scoped.add(e);
            } else {
                // self：管理人匹配当前登录人；无管理人时也纳入，避免空台
                if (!StringUtils.hasText(e.getManagerName())
                        || !StringUtils.hasText(displayName)
                        || displayName.equals(e.getManagerName())) {
                    scoped.add(e);
                }
            }
        }

        vo.setWorkbenchPatientCount(scoped.size());
        for (Encounter e : scoped) {
            EncounterVO ev = encounterService.getById(e.getId());
            vo.getWorkbenchPatients().add(ev);
        }
        Map<String, Integer> reviewStats = screenReviewTaskService.countStats();
        vo.setRescreenPending(reviewStats.get("screenPending"));
        vo.setReassessPending(reviewStats.get("assessPending"));

        Map<String, Integer> roundStats = roundService.stats();
        vo.setRoundToday(roundStats.get("today"));
        vo.setRoundOverdue(roundStats.get("overdue"));

        Map<String, Integer> consultStats = consultService.stats();
        vo.setConsultPending(consultStats.get("pending"));

        long preparePending = prepareOrderMapper.selectCount(new LambdaQueryWrapper<ClinicPrepareOrder>()
                .eq(ClinicPrepareOrder::getStatus, "pending"));
        vo.setPreparePending((int) preparePending);

        long deliveryPending = deliveryOrderMapper.selectCount(new LambdaQueryWrapper<ClinicDeliveryOrder>()
                .eq(ClinicDeliveryOrder::getStatus, "pending"));
        vo.setDeliveryPending((int) deliveryPending);

        return vo;
    }

    private String currentDisplayName() {
        try {
            RequestAttributes attrs = RequestContextHolder.getRequestAttributes();
            if (!(attrs instanceof ServletRequestAttributes)) return null;
            HttpServletRequest request = ((ServletRequestAttributes) attrs).getRequest();
            Object name = request.getAttribute(AuthInterceptor.ATTR_DISPLAY_NAME);
            return name == null ? null : String.valueOf(name);
        } catch (Exception ex) {
            return null;
        }
    }
}
