package com.nutrition.admin.service;

import com.alibaba.excel.EasyExcel;
import com.alibaba.excel.annotation.ExcelProperty;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.entity.NutritionDiagnosis;
import com.nutrition.admin.entity.NutritionOrder;
import com.nutrition.admin.entity.NutritionScreening;
import com.nutrition.admin.entity.NutritionSetting;
import com.nutrition.admin.mapper.NutritionDiagnosisMapper;
import com.nutrition.admin.mapper.NutritionOrderMapper;
import com.nutrition.admin.mapper.NutritionScreeningMapper;
import com.nutrition.admin.mapper.NutritionSettingMapper;
import lombok.Data;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Service
public class NutritionDataService {

    private final NutritionScreeningMapper screeningMapper;
    private final NutritionDiagnosisMapper diagnosisMapper;
    private final NutritionSettingMapper settingMapper;
    private final NutritionOrderMapper orderMapper;

    public NutritionDataService(NutritionScreeningMapper screeningMapper,
                                NutritionDiagnosisMapper diagnosisMapper,
                                NutritionSettingMapper settingMapper,
                                NutritionOrderMapper orderMapper) {
        this.screeningMapper = screeningMapper;
        this.diagnosisMapper = diagnosisMapper;
        this.settingMapper = settingMapper;
        this.orderMapper = orderMapper;
    }

    public PageResult<NutritionScreening> pageScreening(int pageNum, int pageSize, String patientName, String riskLevel) {
        LambdaQueryWrapper<NutritionScreening> qw = new LambdaQueryWrapper<NutritionScreening>();
        if (StringUtils.hasText(patientName)) {
            qw.like(NutritionScreening::getPatientName, patientName);
        }
        if (StringUtils.hasText(riskLevel)) {
            qw.eq(NutritionScreening::getRiskLevel, riskLevel);
        }
        qw.orderByDesc(NutritionScreening::getId);
        Page<NutritionScreening> page = screeningMapper.selectPage(new Page<NutritionScreening>(pageNum, pageSize), qw);
        return new PageResult<NutritionScreening>(page.getTotal(), page.getRecords());
    }

    public void createScreening(NutritionScreening entity) { screeningMapper.insert(entity); }
    public void updateScreening(NutritionScreening entity) { screeningMapper.updateById(entity); }
    public void deleteScreening(Long id) { screeningMapper.deleteById(id); }

    public void exportScreening(HttpServletResponse response) throws IOException {
        List<NutritionScreening> list = screeningMapper.selectList(new LambdaQueryWrapper<NutritionScreening>().orderByDesc(NutritionScreening::getId));
        List<ScreeningExcel> rows = new ArrayList<ScreeningExcel>();
        for (NutritionScreening item : list) {
            ScreeningExcel row = new ScreeningExcel();
            BeanUtils.copyProperties(item, row);
            rows.add(row);
        }
        ExcelExportHelper.export(response, "营养筛查", ScreeningExcel.class, rows);
    }

    public int importScreening(MultipartFile file) throws IOException {
        List<ScreeningExcel> rows = EasyExcel.read(file.getInputStream()).head(ScreeningExcel.class).sheet().doReadSync();
        int count = 0;
        for (ScreeningExcel row : rows) {
            NutritionScreening entity = new NutritionScreening();
            BeanUtils.copyProperties(row, entity);
            screeningMapper.insert(entity);
            count++;
        }
        return count;
    }

    public PageResult<NutritionDiagnosis> pageDiagnosis(int pageNum, int pageSize, String patientName) {
        LambdaQueryWrapper<NutritionDiagnosis> qw = new LambdaQueryWrapper<NutritionDiagnosis>();
        if (StringUtils.hasText(patientName)) {
            qw.like(NutritionDiagnosis::getPatientName, patientName);
        }
        qw.orderByDesc(NutritionDiagnosis::getId);
        Page<NutritionDiagnosis> page = diagnosisMapper.selectPage(new Page<NutritionDiagnosis>(pageNum, pageSize), qw);
        return new PageResult<NutritionDiagnosis>(page.getTotal(), page.getRecords());
    }

    public void createDiagnosis(NutritionDiagnosis entity) { diagnosisMapper.insert(entity); }
    public void updateDiagnosis(NutritionDiagnosis entity) { diagnosisMapper.updateById(entity); }
    public void deleteDiagnosis(Long id) { diagnosisMapper.deleteById(id); }

    public void exportDiagnosis(HttpServletResponse response) throws IOException {
        List<NutritionDiagnosis> list = diagnosisMapper.selectList(new LambdaQueryWrapper<NutritionDiagnosis>().orderByDesc(NutritionDiagnosis::getId));
        List<DiagnosisExcel> rows = new ArrayList<DiagnosisExcel>();
        for (NutritionDiagnosis item : list) {
            DiagnosisExcel row = new DiagnosisExcel();
            BeanUtils.copyProperties(item, row);
            rows.add(row);
        }
        ExcelExportHelper.export(response, "营养诊断", DiagnosisExcel.class, rows);
    }

    public int importDiagnosis(MultipartFile file) throws IOException {
        List<DiagnosisExcel> rows = EasyExcel.read(file.getInputStream()).head(DiagnosisExcel.class).sheet().doReadSync();
        int count = 0;
        for (DiagnosisExcel row : rows) {
            NutritionDiagnosis entity = new NutritionDiagnosis();
            BeanUtils.copyProperties(row, entity);
            diagnosisMapper.insert(entity);
            count++;
        }
        return count;
    }

    public PageResult<NutritionSetting> pageSetting(int pageNum, int pageSize, String patientName) {
        LambdaQueryWrapper<NutritionSetting> qw = new LambdaQueryWrapper<NutritionSetting>();
        if (StringUtils.hasText(patientName)) {
            qw.like(NutritionSetting::getPatientName, patientName);
        }
        qw.orderByDesc(NutritionSetting::getId);
        Page<NutritionSetting> page = settingMapper.selectPage(new Page<NutritionSetting>(pageNum, pageSize), qw);
        return new PageResult<NutritionSetting>(page.getTotal(), page.getRecords());
    }

    public void createSetting(NutritionSetting entity) { settingMapper.insert(entity); }
    public void updateSetting(NutritionSetting entity) { settingMapper.updateById(entity); }
    public void deleteSetting(Long id) { settingMapper.deleteById(id); }

    public void exportSetting(HttpServletResponse response) throws IOException {
        List<NutritionSetting> list = settingMapper.selectList(new LambdaQueryWrapper<NutritionSetting>().orderByDesc(NutritionSetting::getId));
        List<SettingExcel> rows = new ArrayList<SettingExcel>();
        for (NutritionSetting item : list) {
            SettingExcel row = new SettingExcel();
            BeanUtils.copyProperties(item, row);
            rows.add(row);
        }
        ExcelExportHelper.export(response, "营养设定", SettingExcel.class, rows);
    }

    public int importSetting(MultipartFile file) throws IOException {
        List<SettingExcel> rows = EasyExcel.read(file.getInputStream()).head(SettingExcel.class).sheet().doReadSync();
        int count = 0;
        for (SettingExcel row : rows) {
            NutritionSetting entity = new NutritionSetting();
            BeanUtils.copyProperties(row, entity);
            settingMapper.insert(entity);
            count++;
        }
        return count;
    }

    public PageResult<NutritionOrder> pageOrder(int pageNum, int pageSize, String patientName, String orderType) {
        LambdaQueryWrapper<NutritionOrder> qw = new LambdaQueryWrapper<NutritionOrder>();
        if (StringUtils.hasText(patientName)) {
            qw.like(NutritionOrder::getPatientName, patientName);
        }
        if (StringUtils.hasText(orderType)) {
            qw.eq(NutritionOrder::getOrderType, orderType);
        }
        qw.orderByDesc(NutritionOrder::getId);
        Page<NutritionOrder> page = orderMapper.selectPage(new Page<NutritionOrder>(pageNum, pageSize), qw);
        return new PageResult<NutritionOrder>(page.getTotal(), page.getRecords());
    }

    public void createOrder(NutritionOrder entity) {
        if (!StringUtils.hasText(entity.getStatus())) {
            entity.setStatus("ACTIVE");
        }
        orderMapper.insert(entity);
    }

    public void updateOrder(NutritionOrder entity) { orderMapper.updateById(entity); }
    public void deleteOrder(Long id) { orderMapper.deleteById(id); }

    public void exportOrder(HttpServletResponse response) throws IOException {
        List<NutritionOrder> list = orderMapper.selectList(new LambdaQueryWrapper<NutritionOrder>().orderByDesc(NutritionOrder::getId));
        List<OrderExcel> rows = new ArrayList<OrderExcel>();
        for (NutritionOrder item : list) {
            OrderExcel row = new OrderExcel();
            BeanUtils.copyProperties(item, row);
            rows.add(row);
        }
        ExcelExportHelper.export(response, "营养医嘱", OrderExcel.class, rows);
    }

    public int importOrder(MultipartFile file) throws IOException {
        List<OrderExcel> rows = EasyExcel.read(file.getInputStream()).head(OrderExcel.class).sheet().doReadSync();
        int count = 0;
        for (OrderExcel row : rows) {
            NutritionOrder entity = new NutritionOrder();
            BeanUtils.copyProperties(row, entity);
            if (!StringUtils.hasText(entity.getStatus())) {
                entity.setStatus("ACTIVE");
            }
            orderMapper.insert(entity);
            count++;
        }
        return count;
    }

    @Data
    public static class ScreeningExcel {
        @ExcelProperty("患者姓名")
        private String patientName;
        @ExcelProperty("患者编号")
        private String patientNo;
        @ExcelProperty("病区")
        private String ward;
        @ExcelProperty("量表名称")
        private String scaleName;
        @ExcelProperty("得分")
        private BigDecimal score;
        @ExcelProperty("风险等级")
        private String riskLevel;
        @ExcelProperty("筛查日期")
        private Date screeningDate;
        @ExcelProperty("结果")
        private String result;
        @ExcelProperty("备注")
        private String remark;
    }

    @Data
    public static class DiagnosisExcel {
        @ExcelProperty("患者姓名")
        private String patientName;
        @ExcelProperty("患者编号")
        private String patientNo;
        @ExcelProperty("诊断编码")
        private String diagnosisCode;
        @ExcelProperty("诊断名称")
        private String diagnosisName;
        @ExcelProperty("诊断描述")
        private String description;
        @ExcelProperty("诊断日期")
        private Date diagnosisDate;
        @ExcelProperty("备注")
        private String remark;
    }

    @Data
    public static class SettingExcel {
        @ExcelProperty("患者姓名")
        private String patientName;
        @ExcelProperty("患者编号")
        private String patientNo;
        @ExcelProperty("公式类型")
        private String formulaType;
        @ExcelProperty("热量")
        private BigDecimal calorie;
        @ExcelProperty("蛋白")
        private BigDecimal protein;
        @ExcelProperty("营养建议")
        private String suggestion;
        @ExcelProperty("设定日期")
        private Date settingDate;
        @ExcelProperty("备注")
        private String remark;
    }

    @Data
    public static class OrderExcel {
        @ExcelProperty("患者姓名")
        private String patientName;
        @ExcelProperty("患者编号")
        private String patientNo;
        @ExcelProperty("医嘱类型")
        private String orderType;
        @ExcelProperty("商品名称")
        private String productName;
        @ExcelProperty("剂量")
        private String dosage;
        @ExcelProperty("频率")
        private String frequency;
        @ExcelProperty("状态")
        private String status;
        @ExcelProperty("开立日期")
        private Date orderDate;
        @ExcelProperty("备注")
        private String remark;
    }
}