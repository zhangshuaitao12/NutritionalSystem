package com.nutrition.admin;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.nutrition")
@MapperScan({"com.nutrition.admin.mapper", "com.nutrition.clinic.mapper"})
public class NutritionAdminApplication {
    public static void main(String[] args) {
        SpringApplication.run(NutritionAdminApplication.class, args);
    }
}