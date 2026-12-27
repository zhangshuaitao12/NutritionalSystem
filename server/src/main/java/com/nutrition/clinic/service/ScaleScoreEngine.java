package com.nutrition.clinic.service;

import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.scale.ScaleDefinitionDTO;
import com.nutrition.clinic.dto.scale.ScaleItemDTO;
import com.nutrition.clinic.dto.scale.ScaleOptionDTO;
import com.nutrition.clinic.dto.scale.ScaleOptionGroupDTO;
import com.nutrition.clinic.dto.scale.ScaleResultRuleDTO;
import com.nutrition.clinic.dto.scale.ScaleSectionDTO;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class ScaleScoreEngine {

    public static class ScoreOutcome {
        private final BigDecimal score;
        private final ScaleResultRuleDTO rule;

        public ScoreOutcome(BigDecimal score, ScaleResultRuleDTO rule) {
            this.score = score;
            this.rule = rule;
        }

        public BigDecimal getScore() {
            return score;
        }

        public ScaleResultRuleDTO getRule() {
            return rule;
        }
    }

    public ScoreOutcome score(ScaleDefinitionDTO def, Map<String, String> answers) {
        if (answers == null) {
            answers = new HashMap<String, String>();
        }
        String strategy = def.getScoringStrategy();
        if (strategy == null || strategy.isEmpty()) {
            strategy = "sum";
        }
        if ("nrs-inpatient-max-nutrition".equals(strategy)) {
            return scoreNrsInpatient(def, answers);
        }
        if ("glim-phenotype-etiology".equals(strategy)) {
            return scoreGlim(def, answers);
        }
        if ("sga-grade-vote".equals(strategy)) {
            return scoreSga(def, answers);
        }
        SumResult sumResult = computeSum(def, answers);
        BigDecimal total = sumResult.total;
        if ("sum-round-1dp".equals(strategy)) {
            total = total.setScale(1, RoundingMode.HALF_UP);
        }
        ScaleResultRuleDTO rule = matchRule(def.getResultRules(), total.intValue());
        if (rule == null && "sum-round-1dp".equals(strategy)) {
            rule = matchRuleDecimal(def.getResultRules(), total);
        }
        if (rule == null) {
            throw new BusinessException(500, "未匹配到结论规则，总分=" + total);
        }
        return new ScoreOutcome(total, rule);
    }

  private ScoreOutcome scoreNrsInpatient(ScaleDefinitionDTO def, Map<String, String> answers) {
        int anthro = itemScoreById(def, answers, "anthroScore");
        int wl = itemScoreById(def, answers, "weightLossScore");
        int intake = itemScoreById(def, answers, "intakeReduceScore");
        int nutrition = Math.max(anthro, Math.max(wl, intake));
        int disease = itemScoreById(def, answers, "diseaseScore");
        int age = itemScoreById(def, answers, "ageScore");
        requireAnswer(def, answers, "diseaseScore");
        requireAnswer(def, answers, "anthroScore");
        requireAnswer(def, answers, "weightLossScore");
        requireAnswer(def, answers, "intakeReduceScore");
        requireAnswer(def, answers, "ageScore");
        int total = disease + nutrition + age;
        ScaleResultRuleDTO rule = matchRule(def.getResultRules(), total);
        if (rule == null) {
            throw new BusinessException(500, "未匹配到结论规则，总分=" + total);
        }
        return new ScoreOutcome(BigDecimal.valueOf(total), rule);
    }

    private ScoreOutcome scoreGlim(ScaleDefinitionDTO def, Map<String, String> answers) {
        requireAnswer(def, answers, "phenotype");
        requireAnswer(def, answers, "etiology");
        int phen = parseInt(answers.get("phenotype"));
        int etio = parseInt(answers.get("etiology"));
        int total = phen + etio;
        boolean hasP = phen > 0;
        boolean hasE = etio > 0;
        ScaleResultRuleDTO rule = new ScaleResultRuleDTO();
        if (hasP && hasE) {
            if (total >= 3) {
                rule = findRuleByKey(def.getResultRules(), "sev");
                if (rule == null) {
                    rule = cloneRule(def.getResultRules(), "重度营养不良", "high", "sev");
                }
            } else {
                rule = findRuleByKey(def.getResultRules(), "mod");
                if (rule == null) {
                    rule = cloneRule(def.getResultRules(), "中度营养不良", "mid", "mod");
                }
            }
        } else {
            rule = findRuleByKey(def.getResultRules(), "none");
            if (rule == null) {
                rule = cloneRule(def.getResultRules(), "不符合 GLIM 营养不良诊断", "low", "none");
            }
        }
        return new ScoreOutcome(BigDecimal.valueOf(total), rule);
    }

    private ScoreOutcome scoreSga(ScaleDefinitionDTO def, Map<String, String> answers) {
        String[] keys = {"weightLoss", "dietChange", "giSymptom", "activity", "stress", "muscle", "fatLoss", "edema"};
        int countB = 0;
        int countC = 0;
        for (String k : keys) {
            requireAnswer(def, answers, k);
            String v = answers.get(k);
            if ("C".equals(v)) {
                countC += 1;
            } else if ("B".equals(v)) {
                countB += 1;
            }
        }
        ScaleResultRuleDTO rule = new ScaleResultRuleDTO();
        BigDecimal score;
        if (countC >= 5) {
            rule = findRuleByKey(def.getResultRules(), "C");
            score = BigDecimal.valueOf(3);
        } else if (countB >= 5) {
            rule = findRuleByKey(def.getResultRules(), "B");
            score = BigDecimal.valueOf(2);
        } else {
            rule = findRuleByKey(def.getResultRules(), "A");
            score = BigDecimal.ONE;
        }
        if (rule == null) {
            throw new BusinessException(500, "SGA 结论规则缺失");
        }
        return new ScoreOutcome(score, rule);
    }

    private static class SumResult {
        BigDecimal total = BigDecimal.ZERO;
    }

    private SumResult computeSum(ScaleDefinitionDTO def, Map<String, String> answers) {
        SumResult out = new SumResult();
        List<ScaleSectionDTO> sections = def.getSections();
        if (sections == null) {
            return out;
        }
        int total = 0;
        for (ScaleSectionDTO section : sections) {
            if (section.getItems() == null) {
                continue;
            }
            for (ScaleItemDTO item : section.getItems()) {
                int s = scoreItem(def, item, answers);
                total += s;
            }
        }
        out.total = BigDecimal.valueOf(total);
        return out;
    }

    private int scoreItem(ScaleDefinitionDTO def, ScaleItemDTO item, Map<String, String> answers) {
        String type = item.getType() == null ? "radio" : item.getType();
        String raw = answers.get(item.getId());
        boolean required = item.getRequired() == null || item.getRequired();
        if ("checkbox".equals(type)) {
            List<String> selected = parseMultiValue(raw);
            if (selected.isEmpty()) {
                if (required) {
                    throw new BusinessException(400, "请完成必填项：" + item.getLabel());
                }
                return 0;
            }
            List<ScaleOptionDTO> flat = flattenOptions(item);
            if ("max".equals(item.getScoreMode())) {
                int max = 0;
                for (String v : selected) {
                    ScaleOptionDTO o = findInList(flat, v);
                    if (o == null) {
                        throw new BusinessException(400, "选项无效：" + item.getLabel());
                    }
                    int os = o.getScore() == null ? 0 : o.getScore();
                    if (os > max) {
                        max = os;
                    }
                }
                return max;
            }
            return item.getGroupScore() == null ? 0 : item.getGroupScore();
        }
        if (!StringUtils.hasText(raw)) {
            if (required) {
                throw new BusinessException(400, "请完成必填项：" + item.getLabel());
            }
            return 0;
        }
        ScaleOptionDTO matched = findOption(item, raw);
        if (matched == null) {
            throw new BusinessException(400, "选项无效：" + item.getLabel());
        }
        return matched.getScore() == null ? 0 : matched.getScore();
    }

    private void requireAnswer(ScaleDefinitionDTO def, Map<String, String> answers, String itemId) {
        ScaleItemDTO item = findItem(def, itemId);
        if (item == null) {
            return;
        }
        String raw = answers.get(itemId);
        if ("checkbox".equals(item.getType())) {
            if (parseMultiValue(raw).isEmpty()) {
                throw new BusinessException(400, "请完成必填项：" + item.getLabel());
            }
        } else if (!StringUtils.hasText(raw)) {
            throw new BusinessException(400, "请完成必填项：" + item.getLabel());
        }
    }

    private int itemScoreById(ScaleDefinitionDTO def, Map<String, String> answers, String itemId) {
        ScaleItemDTO item = findItem(def, itemId);
        if (item == null) {
            return 0;
        }
        return scoreItem(def, item, answers);
    }

    private ScaleItemDTO findItem(ScaleDefinitionDTO def, String itemId) {
        if (def.getSections() == null) {
            return null;
        }
        for (ScaleSectionDTO sec : def.getSections()) {
            if (sec.getItems() == null) {
                continue;
            }
            for (ScaleItemDTO item : sec.getItems()) {
                if (itemId.equals(item.getId())) {
                    return item;
                }
            }
        }
        return null;
    }

    private List<String> parseMultiValue(String raw) {
        if (!StringUtils.hasText(raw)) {
            return new ArrayList<String>();
        }
        String t = raw.trim();
        if (t.startsWith("[")) {
            try {
                t = t.replace("[", "").replace("]", "").replace("\"", "");
            } catch (Exception ignored) {
                // fall through
            }
        }
        String[] parts = t.split(",");
        List<String> list = new ArrayList<String>();
        for (String p : parts) {
            String s = p.trim();
            if (!s.isEmpty()) {
                list.add(s);
            }
        }
        return list;
    }

    private List<ScaleOptionDTO> flattenOptions(ScaleItemDTO item) {
        List<ScaleOptionDTO> flat = new ArrayList<ScaleOptionDTO>();
        if (item.getOptions() != null) {
            flat.addAll(item.getOptions());
        }
        if (item.getOptionGroups() != null) {
            for (ScaleOptionGroupDTO g : item.getOptionGroups()) {
                if (g.getOptions() != null) {
                    flat.addAll(g.getOptions());
                }
            }
        }
        return flat;
    }

    private ScaleOptionDTO findInList(List<ScaleOptionDTO> list, String value) {
        for (ScaleOptionDTO opt : list) {
            if (value.equals(opt.getValue())) {
                return opt;
            }
        }
        return null;
    }

    private ScaleOptionDTO findOption(ScaleItemDTO item, String value) {
        return findInList(flattenOptions(item), value);
    }

    private ScaleResultRuleDTO matchRule(List<ScaleResultRuleDTO> rules, int total) {
        if (rules == null) {
            return null;
        }
        for (ScaleResultRuleDTO rule : rules) {
            if (rule.getMinScore() == null && rule.getMaxScore() == null) {
                continue;
            }
            int min = rule.getMinScore() == null ? Integer.MIN_VALUE : rule.getMinScore();
            int max = rule.getMaxScore() == null ? Integer.MAX_VALUE : rule.getMaxScore();
            if (total >= min && total <= max) {
                return rule;
            }
        }
        return null;
    }

    private ScaleResultRuleDTO matchRuleDecimal(List<ScaleResultRuleDTO> rules, BigDecimal total) {
        if (rules == null) {
            return null;
        }
        int t = total.intValue();
        return matchRule(rules, t);
    }

    private ScaleResultRuleDTO findRuleByKey(List<ScaleResultRuleDTO> rules, String key) {
        if (rules == null) {
            return null;
        }
        for (ScaleResultRuleDTO r : rules) {
            if (key.equals(r.getKey())) {
                return r;
            }
        }
        return null;
    }

    private ScaleResultRuleDTO cloneRule(List<ScaleResultRuleDTO> rules, String result, String risk, String key) {
        ScaleResultRuleDTO rule = new ScaleResultRuleDTO();
        rule.setKey(key);
        rule.setResult(result);
        rule.setText(result);
        rule.setRisk(risk);
        return rule;
    }

    private int parseInt(String v) {
        if (!StringUtils.hasText(v)) {
            return 0;
        }
        try {
            return Integer.parseInt(v.trim());
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}