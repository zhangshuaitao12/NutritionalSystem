package com.nutrition.clinic.service;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

/**
 * 院方病史演示数据（正式对接 HIS 前，同步接口从此拉取）。
 */
public final class HospitalHistoryStub {

    public static final String SOURCE = "医院系统";

    private static final Map<String, StubRecord> BY_PATIENT = build();

    private HospitalHistoryStub() {
    }

    public static StubRecord get(String patientId) {
        if (patientId == null) {
            return null;
        }
        return BY_PATIENT.get(patientId);
    }

    private static Map<String, StubRecord> build() {
        Map<String, StubRecord> m = new HashMap<String, StubRecord>();
        m.put("p1", rec(
                "近 3 月体重下降约 8kg，食欲减退，乏力。",
                "患者因 2 型糖尿病入院。近 3 月进食量较前减少约 50%，伴乏力、活动耐量下降；无发热、腹痛、腹泻。近期血糖控制欠佳。",
                "2 型糖尿病病史 10 余年，口服降糖药；否认肝炎、结核病史。",
                "青霉素过敏；否认食物过敏。",
                "父亲有糖尿病病史；母亲体健。",
                "T 36.6℃，P 78 次/分，R 18 次/分，BP 128/76 mmHg。消瘦貌，皮肤弹性稍差，双肺呼吸音清，腹软无压痛，双下肢无水肿。",
                "入院后完善检验，白蛋白偏低；已行营养风险筛查，存在营养风险，拟启动肠内营养支持并监测耐受情况。",
                "加强营养支持，监测体重与白蛋白；控制血糖，观察胃肠道耐受。",
                "已婚已育。"
        ));
        m.put("p2", rec(
                "胃部分切除术后进食量少，伴腹胀。",
                "患者因胃部分切除术后入院。术后第 5 天，流质饮食耐受一般，偶有腹胀、恶心，无呕吐、黑便。",
                "慢性胃炎病史；否认高血压、糖尿病。",
                "否认药物及食物过敏。",
                "否认家族遗传病史。",
                "T 36.8℃，P 82 次/分，R 18 次/分，BP 118/72 mmHg。腹部切口愈合可，腹软轻压痛，肠鸣音可及。",
                "术后恢复中，已开少渣半流膳食医嘱，观察进食耐受，逐步过渡饮食。",
                "少食多餐，避免产气食物；监测体重与伤口愈合。",
                "已婚。"
        ));
        m.put("p3", rec(
                "重症监护中，经口进食不能，需营养支持。",
                "患者因重症转入 ICU。目前经口进食不能，胃肠功能部分恢复，拟肠外联合肠内过渡。",
                "慢性阻塞性肺疾病、高血压病史。",
                "磺胺类过敏。",
                "不详。",
                "机械通气辅助，循环尚稳。腹软，肠鸣音弱。双下肢轻度水肿。",
                "肠外营养进行中，试启低速肠内输注，监测胃储留与耐受。",
                "逐步过渡至肠内营养，监测电解质与肝肾功能。",
                "已婚。"
        ));
        return Collections.unmodifiableMap(m);
    }

    private static StubRecord rec(String chief, String present, String past, String allergy, String family,
                                  String exam, String course, String advice, String marriage) {
        StubRecord r = new StubRecord();
        r.chiefComplaint = chief;
        r.presentIllness = present;
        r.pastHistory = past;
        r.allergyHistory = allergy;
        r.familyHistory = family;
        r.physicalExam = exam;
        r.courseRecord = course;
        r.advice = advice;
        r.marriageHistory = marriage;
        return r;
    }

    public static class StubRecord {
        public String chiefComplaint;
        public String presentIllness;
        public String pastHistory;
        public String allergyHistory;
        public String familyHistory;
        public String physicalExam;
        public String courseRecord;
        public String advice;
        public String marriageHistory;
    }
}