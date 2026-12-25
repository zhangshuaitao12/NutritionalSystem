package com.nutrition.clinic.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * LIS 检验报告演示数据（正式对接前，同步从此 upsert）。
 */
public final class HospitalLabStub {

    private static final Map<String, List<ReportTemplate>> BY_PATIENT = build();

    private HospitalLabStub() {
    }

    public static List<ReportTemplate> templates(String patientId) {
        if (patientId == null) {
            return Collections.emptyList();
        }
        List<ReportTemplate> list = BY_PATIENT.get(patientId);
        return list == null ? Collections.emptyList() : list;
    }

    private static Map<String, List<ReportTemplate>> build() {
        Map<String, List<ReportTemplate>> m = new HashMap<String, List<ReportTemplate>>();
        m.put("p1", reports(
                report("stub-p1-bio", "生化检验", "肝肾功能与营养相关生化", "血清",
                        item("白蛋白", "28", "g/L", "40-55", "L"),
                        item("前白蛋白", "150", "mg/L", "200-400", "L"),
                        item("空腹血糖", "8.6", "mmol/L", "3.9-6.1", "H")
                ),
                report("stub-p1-cbc", "常规检查", "血常规检查", "全血",
                        item("血红蛋白", "72", "g/L", "115-150", "L"),
                        item("白细胞", "5.6", "10^9/L", "3.5-9.5", "")
                )
        ));
        m.put("p2", reports(
                report("stub-p2-cbc", "常规检查", "血常规检查", "全血",
                        item("血红蛋白", "118", "g/L", "115-150", ""),
                        item("血小板", "210", "10^9/L", "125-350", "")
                )
        ));
        m.put("p3", reports(
                report("stub-p3-bio", "生化检验", "肝肾功能", "血清",
                        item("前白蛋白", "120", "mg/L", "200-400", "L"),
                        item("白蛋白", "26", "g/L", "40-55", "L")
                )
        ));
        return Collections.unmodifiableMap(m);
    }

    @SafeVarargs
    private static List<ReportTemplate> reports(ReportTemplate... rows) {
        List<ReportTemplate> list = new ArrayList<ReportTemplate>();
        Collections.addAll(list, rows);
        return list;
    }

    private static ReportTemplate report(String id, String project, String title, String sample, ItemTemplate... items) {
        ReportTemplate r = new ReportTemplate();
        r.stubId = id;
        r.projectName = project;
        r.title = title;
        r.specimen = sample;
        r.clinicalNote = "院方同步检验报告";
        r.items = new ArrayList<ItemTemplate>();
        Collections.addAll(r.items, items);
        return r;
    }

    private static ItemTemplate item(String name, String value, String unit, String ref, String flag) {
        ItemTemplate it = new ItemTemplate();
        it.itemName = name;
        it.resultValue = value;
        it.unit = unit;
        it.refRange = ref;
        it.flag = flag;
        return it;
    }

    public static class ReportTemplate {
        public String stubId;
        public String projectName;
        public String title;
        public String specimen;
        public String clinicalNote;
        public String reportUrl;
        public List<ItemTemplate> items;
    }

    public static class ItemTemplate {
        public String itemName;
        public String resultValue;
        public String unit;
        public String refRange;
        public String flag;
    }
}