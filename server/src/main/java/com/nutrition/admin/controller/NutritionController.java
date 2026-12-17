package com.nutrition.admin.controller;

import com.nutrition.admin.common.PageResult;
import com.nutrition.admin.common.Result;
import com.nutrition.admin.entity.NutritionDiagnosis;
import com.nutrition.admin.entity.NutritionOrder;
import com.nutrition.admin.entity.NutritionScreening;
import com.nutrition.admin.entity.NutritionSetting;
import com.nutrition.admin.service.NutritionDataService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

@RestController
@RequestMapping("/nutrition")
public class NutritionController {

    private final NutritionDataService nutritionDataService;

    public NutritionController(NutritionDataService nutritionDataService) {
        this.nutritionDataService = nutritionDataService;
    }

    @GetMapping("/screenings")
    public Result<PageResult<NutritionScreening>> pageScreening(@RequestParam(defaultValue = "1") int pageNum,
                                                                @RequestParam(defaultValue = "10") int pageSize,
                                                                @RequestParam(required = false) String patientName,
                                                                @RequestParam(required = false) String riskLevel) {
        return Result.ok(nutritionDataService.pageScreening(pageNum, pageSize, patientName, riskLevel));
    }

    @PostMapping("/screenings")
    public Result<?> createScreening(@RequestBody NutritionScreening entity) {
        nutritionDataService.createScreening(entity);
        return Result.ok();
    }

    @PutMapping("/screenings")
    public Result<?> updateScreening(@RequestBody NutritionScreening entity) {
        nutritionDataService.updateScreening(entity);
        return Result.ok();
    }

    @DeleteMapping("/screenings/{id}")
    public Result<?> deleteScreening(@PathVariable Long id) {
        nutritionDataService.deleteScreening(id);
        return Result.ok();
    }

    @GetMapping("/screenings/export")
    public void exportScreening(HttpServletResponse response) throws IOException {
        nutritionDataService.exportScreening(response);
    }

    @PostMapping("/screenings/import")
    public Result<Integer> importScreening(@RequestParam("file") MultipartFile file) throws IOException {
        return Result.ok(nutritionDataService.importScreening(file));
    }

    @GetMapping("/diagnoses")
    public Result<PageResult<NutritionDiagnosis>> pageDiagnosis(@RequestParam(defaultValue = "1") int pageNum,
                                                                @RequestParam(defaultValue = "10") int pageSize,
                                                                @RequestParam(required = false) String patientName) {
        return Result.ok(nutritionDataService.pageDiagnosis(pageNum, pageSize, patientName));
    }

    @PostMapping("/diagnoses")
    public Result<?> createDiagnosis(@RequestBody NutritionDiagnosis entity) {
        nutritionDataService.createDiagnosis(entity);
        return Result.ok();
    }

    @PutMapping("/diagnoses")
    public Result<?> updateDiagnosis(@RequestBody NutritionDiagnosis entity) {
        nutritionDataService.updateDiagnosis(entity);
        return Result.ok();
    }

    @DeleteMapping("/diagnoses/{id}")
    public Result<?> deleteDiagnosis(@PathVariable Long id) {
        nutritionDataService.deleteDiagnosis(id);
        return Result.ok();
    }

    @GetMapping("/diagnoses/export")
    public void exportDiagnosis(HttpServletResponse response) throws IOException {
        nutritionDataService.exportDiagnosis(response);
    }

    @PostMapping("/diagnoses/import")
    public Result<Integer> importDiagnosis(@RequestParam("file") MultipartFile file) throws IOException {
        return Result.ok(nutritionDataService.importDiagnosis(file));
    }

    @GetMapping("/settings")
    public Result<PageResult<NutritionSetting>> pageSetting(@RequestParam(defaultValue = "1") int pageNum,
                                                            @RequestParam(defaultValue = "10") int pageSize,
                                                            @RequestParam(required = false) String patientName) {
        return Result.ok(nutritionDataService.pageSetting(pageNum, pageSize, patientName));
    }

    @PostMapping("/settings")
    public Result<?> createSetting(@RequestBody NutritionSetting entity) {
        nutritionDataService.createSetting(entity);
        return Result.ok();
    }

    @PutMapping("/settings")
    public Result<?> updateSetting(@RequestBody NutritionSetting entity) {
        nutritionDataService.updateSetting(entity);
        return Result.ok();
    }

    @DeleteMapping("/settings/{id}")
    public Result<?> deleteSetting(@PathVariable Long id) {
        nutritionDataService.deleteSetting(id);
        return Result.ok();
    }

    @GetMapping("/settings/export")
    public void exportSetting(HttpServletResponse response) throws IOException {
        nutritionDataService.exportSetting(response);
    }

    @PostMapping("/settings/import")
    public Result<Integer> importSetting(@RequestParam("file") MultipartFile file) throws IOException {
        return Result.ok(nutritionDataService.importSetting(file));
    }

    @GetMapping("/orders")
    public Result<PageResult<NutritionOrder>> pageOrder(@RequestParam(defaultValue = "1") int pageNum,
                                                        @RequestParam(defaultValue = "10") int pageSize,
                                                        @RequestParam(required = false) String patientName,
                                                        @RequestParam(required = false) String orderType) {
        return Result.ok(nutritionDataService.pageOrder(pageNum, pageSize, patientName, orderType));
    }

    @PostMapping("/orders")
    public Result<?> createOrder(@RequestBody NutritionOrder entity) {
        nutritionDataService.createOrder(entity);
        return Result.ok();
    }

    @PutMapping("/orders")
    public Result<?> updateOrder(@RequestBody NutritionOrder entity) {
        nutritionDataService.updateOrder(entity);
        return Result.ok();
    }

    @DeleteMapping("/orders/{id}")
    public Result<?> deleteOrder(@PathVariable Long id) {
        nutritionDataService.deleteOrder(id);
        return Result.ok();
    }

    @GetMapping("/orders/export")
    public void exportOrder(HttpServletResponse response) throws IOException {
        nutritionDataService.exportOrder(response);
    }

    @PostMapping("/orders/import")
    public Result<Integer> importOrder(@RequestParam("file") MultipartFile file) throws IOException {
        return Result.ok(nutritionDataService.importOrder(file));
    }
}