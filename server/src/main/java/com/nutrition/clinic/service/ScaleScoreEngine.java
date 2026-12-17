package com.nutrition.clinic.service;

import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.scale.ScaleDefinitionDTO;
import com.nutrition.clinic.dto.scale.ScaleItemDTO;
import com.nutrition.clinic.dto.scale.ScaleOptionDTO;
import com.nutrition.clinic.dto.scale.ScaleResultRuleDTO;
import com.nutrition.clinic.dto.scale.ScaleSectionDTO;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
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
        int total = 0;
        List<ScaleSectionDTO> sections = def.getSections();
        if (sections != null) {
            for (ScaleSectionDTO section : sections) {
                if (section.getItems() == null) {
                    continue;
                }
                for (ScaleItemDTO item : section.getItems()) {
                    String value = answers.get(item.getId());
                    boolean required = item.getRequired() == null || item.getRequired();
                    if (!StringUtils.hasText(value)) {
                        if (required) {
                            throw new BusinessException(400, "请完成必填项：" + item.getLabel());
                        }
                        continue;
                    }
                    ScaleOptionDTO matched = findOption(item, value);
                    if (matched == null) {
                        throw new BusinessException(400, "选项无效：" + item.getLabel());
                    }
                    total += matched.getScore() == null ? 0 : matched.getScore();
                }
            }
        }
        ScaleResultRuleDTO rule = matchRule(def.getResultRules(), total);
        if (rule == null) {
            throw new BusinessException(500, "未匹配到结论规则，总分=" + total);
        }
        return new ScoreOutcome(BigDecimal.valueOf(total), rule);
    }

    private ScaleOptionDTO findOption(ScaleItemDTO item, String value) {
        if (item.getOptions() == null) {
            return null;
        }
        for (ScaleOptionDTO opt : item.getOptions()) {
            if (value.equals(opt.getValue())) {
                return opt;
            }
        }
        return null;
    }

    private ScaleResultRuleDTO matchRule(List<ScaleResultRuleDTO> rules, int total) {
        if (rules == null) {
            return null;
        }
        for (ScaleResultRuleDTO rule : rules) {
            int min = rule.getMinScore() == null ? Integer.MIN_VALUE : rule.getMinScore();
            int max = rule.getMaxScore() == null ? Integer.MAX_VALUE : rule.getMaxScore();
            if (total >= min && total <= max) {
                return rule;
            }
        }
        return null;
    }
}
