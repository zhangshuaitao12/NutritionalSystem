/**
 * 营养评估原型数据（量表模板模拟后台管理系统下发）
 */
;(function (global) {
  var templates = [
    {
      id: 'pg-sga',
      name: '肿瘤患者主观营养评估表',
      fullName: '肿瘤患者主观营养评估表（PG-SGA）',
      category: '肿瘤评估',
      version: 'v2.0',
      source: '后台管理系统',
      refSource: 'Patient-Generated Subjective Global Assessment（PG-SGA）',
      desc: '体重下降率、进食、症状、活动技能、合并疾病、应激、体格检查',
      enabled: true,
      resultRules: [
        {
          text: '营养良好',
          result: '营养良好',
          match: function (total) {
            return total < 4
          },
        },
        {
          text: '中度营养不良',
          result: '中度营养不良',
          match: function (total) {
            return total >= 4 && total < 9
          },
        },
        {
          text: '重度营养不良',
          result: '重度营养不良',
          match: function (total) {
            return total >= 9
          },
        },
      ],
      sections: [
        {
          id: 'weight',
          title: '体重变化',
          items: [
            {
              id: 'weightLoss',
              type: 'radio',
              required: true,
              label: '近 1 个月体重下降',
              options: [
                { value: '0', label: '无下降 / <5%', score: 0 },
                { value: '1', label: '下降 5%~10%', score: 1 },
                { value: '2', label: '下降 10%~20%', score: 2 },
                { value: '3', label: '下降 >20%', score: 3 },
              ],
            },
          ],
        },
        {
          id: 'intake',
          title: '进食情况',
          items: [
            {
              id: 'intake',
              type: 'radio',
              required: true,
              label: '近 1 个月进食量',
              options: [
                { value: '0', label: '无变化或增加', score: 0 },
                { value: '1', label: '轻度减少', score: 1 },
                { value: '2', label: '明显减少', score: 2 },
                { value: '3', label: '几乎不能进食', score: 3 },
              ],
            },
          ],
        },
        {
          id: 'symptom',
          title: '症状',
          items: [
            {
              id: 'symptom',
              type: 'radio',
              required: true,
              label: '影响进食的症状',
              options: [
                { value: '0', label: '无明显症状', score: 0 },
                { value: '1', label: '轻度厌食/早饱', score: 1 },
                { value: '2', label: '恶心呕吐/腹泻', score: 2 },
                { value: '3', label: '严重进食障碍', score: 3 },
              ],
            },
          ],
        },
        {
          id: 'activity',
          title: '活动与功能',
          items: [
            {
              id: 'activity',
              type: 'radio',
              required: true,
              label: '活动能力',
              options: [
                { value: '0', label: '正常活动', score: 0 },
                { value: '1', label: '轻度受限', score: 1 },
                { value: '2', label: '大部分时间卧床', score: 2 },
                { value: '3', label: '卧床不起', score: 3 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total >= 9) return { result: '重度营养不良', risk: 'high', grade: 'C' }
        if (total >= 4) return { result: '中度营养不良', risk: 'mid', grade: 'B' }
        return { result: '营养良好', risk: 'low', grade: 'A' }
      },
    },
    {
      id: 'glim',
      name: 'GLIM营养不良诊断2.0',
      fullName: 'GLIM 营养不良诊断 2.0',
      category: '诊断评估',
      version: 'v2.0',
      source: '后台管理系统',
      refSource: 'Global Leadership Initiative on Malnutrition（GLIM）',
      desc: '表型标准 + 病因标准（体重丢失、BMI、肌肉减少、摄食/吸收障碍、炎症）',
      enabled: true,
      resultRules: [
        {
          text: '不符合 GLIM 营养不良诊断',
          result: '不符合 GLIM 营养不良诊断',
        },
        {
          text: '中度营养不良',
          result: '中度营养不良',
        },
        {
          text: '重度营养不良',
          result: '重度营养不良',
        },
      ],
      sections: [
        {
          id: 'phenotype',
          title: '表型标准',
          items: [
            {
              id: 'phenotype',
              type: 'radio',
              required: true,
              label: '表型表现',
              options: [
                { value: '0', label: '无表型异常', score: 0 },
                { value: '1', label: '非自主体重丢失 5%~10% 或轻度低 BMI', score: 1 },
                { value: '2', label: '体重丢失 >10% 或明显低 BMI / 肌肉减少', score: 2 },
              ],
            },
          ],
        },
        {
          id: 'etiology',
          title: '病因标准',
          items: [
            {
              id: 'etiology',
              type: 'radio',
              required: true,
              label: '病因因素',
              options: [
                { value: '0', label: '无病因因素', score: 0 },
                { value: '1', label: '摄食减少 / 吸收障碍', score: 1 },
                { value: '2', label: '急性/慢性炎症疾病负荷', score: 2 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total, answers) {
        var hasP = Number(answers.phenotype || 0) > 0
        var hasE = Number(answers.etiology || 0) > 0
        if (hasP && hasE) {
          if (total >= 3) return { result: '重度营养不良', risk: 'high' }
          return { result: '中度营养不良', risk: 'mid' }
        }
        return { result: '不符合 GLIM 营养不良诊断', risk: 'low' }
      },
    },
    {
      id: 'sga',
      name: '主观整体评估表 (SGA)',
      fullName: '主观整体评估表（SGA）',
      category: '综合评估',
      version: 'T/CHAS 10-2-12-2020',
      source: '后台管理系统',
      refSource:
        '《国家临床营养专业质控中心关于印发质控工作改进项目行动方案的通知》（T/CHAS 10-2-12-2020）',
      desc: '体重下降、饮食改变、胃肠道症状、活动能力、应激反应、肌肉萎缩、皮下脂肪丢失、踝部水肿（A/B/C 级）',
      enabled: true,
      resultRules: [
        {
          text: '营养良好（SGA-A 级）',
          result: '营养良好（SGA-A 级）',
          match: function (score) {
            return score === 'A'
          },
        },
        {
          text: '中度营养不良（SGA-B 级）',
          result: '中度营养不良（SGA-B 级）',
          match: function (score) {
            return score === 'B'
          },
        },
        {
          text: '重度营养不良（SGA-C 级）',
          result: '重度营养不良（SGA-C 级）',
          match: function (score) {
            return score === 'C'
          },
        },
      ],
      sections: [
        {
          id: 'history',
          title: '病史与功能',
          items: [
            {
              id: 'weightLoss',
              type: 'radio',
              required: true,
              label: '体重下降',
              options: [
                {
                  value: 'A',
                  label: 'A 级：过去 6 个月体重无下降；或下降 >10% 但近 1 个月体重回升',
                  score: 0,
                },
                {
                  value: 'B',
                  label: 'B 级：过去 6 个月持续体重下降 5%~10%',
                  score: 1,
                },
                {
                  value: 'C',
                  label: 'C 级：过去 6 个月体重下降 >10%',
                  score: 2,
                },
              ],
            },
            {
              id: 'dietChange',
              type: 'radio',
              required: true,
              label: '饮食改变',
              options: [
                { value: 'A', label: 'A 级：无改变或轻微改变', score: 0 },
                { value: 'B', label: 'B 级：摄入量下降；或流质饮食', score: 1 },
                { value: 'C', label: 'C 级：摄入量明显不足；或饥饿状态', score: 2 },
              ],
            },
            {
              id: 'giSymptom',
              type: 'radio',
              required: true,
              label: '胃肠道症状（恶心、呕吐、腹泻等）',
              options: [
                { value: 'A', label: 'A 级：无症状', score: 0 },
                { value: 'B', label: 'B 级：有轻度症状，持续时间 <2 周', score: 1 },
                { value: 'C', label: 'C 级：有严重症状，持续时间 >2 周', score: 2 },
              ],
            },
            {
              id: 'activity',
              type: 'radio',
              required: true,
              label: '活动能力',
              options: [
                { value: 'A', label: 'A 级：无限制', score: 0 },
                {
                  value: 'B',
                  label: 'B 级：日常活动受限；或不能进行日常活动，但卧床/坐椅子时间不超过半天',
                  score: 1,
                },
                {
                  value: 'C',
                  label: 'C 级：活动明显受限，只能卧床或坐椅子；或大部分时间卧床且活动很少',
                  score: 2,
                },
              ],
            },
            {
              id: 'stress',
              type: 'radio',
              required: true,
              label: '应激反应',
              options: [
                { value: 'A', label: 'A 级：无发热', score: 0 },
                {
                  value: 'B',
                  label: 'B 级：近 3 日体温波动于 37℃~39℃',
                  score: 1,
                },
                {
                  value: 'C',
                  label: 'C 级：体温 ≥39℃ 且持续超过 3 天',
                  score: 2,
                },
              ],
            },
          ],
        },
        {
          id: 'physical',
          title: '体格检查',
          items: [
            {
              id: 'muscle',
              type: 'radio',
              required: true,
              label: '肌肉萎缩',
              options: [
                { value: 'A', label: 'A 级：无', score: 0 },
                { value: 'B', label: 'B 级：轻~中度', score: 1 },
                { value: 'C', label: 'C 级：重度', score: 2 },
              ],
            },
            {
              id: 'fatLoss',
              type: 'radio',
              required: true,
              label: '皮下脂肪丢失（如 TSF）',
              options: [
                { value: 'A', label: 'A 级：无', score: 0 },
                { value: 'B', label: 'B 级：轻~中度', score: 1 },
                { value: 'C', label: 'C 级：重度', score: 2 },
              ],
            },
            {
              id: 'edema',
              type: 'radio',
              required: true,
              label: '踝部水肿',
              options: [
                { value: 'A', label: 'A 级：无', score: 0 },
                { value: 'B', label: 'B 级：轻~中度', score: 1 },
                { value: 'C', label: 'C 级：重度', score: 2 },
              ],
            },
          ],
        },
      ],
      calcResult: function (_total, answers) {
        var keys = [
          'weightLoss',
          'dietChange',
          'giSymptom',
          'activity',
          'stress',
          'muscle',
          'fatLoss',
          'edema',
        ]
        var countB = 0
        var countC = 0
        keys.forEach(function (k) {
          if (answers[k] === 'C') countC += 1
          else if (answers[k] === 'B') countB += 1
        })
        // 至少 5 项属 C / B，才分别判定为重 / 中度营养不良
        if (countC >= 5) {
          return {
            result: '重度营养不良（SGA-C 级）',
            risk: 'high',
            score: 'C',
            scoreUnit: '级',
          }
        }
        if (countB >= 5) {
          return {
            result: '中度营养不良（SGA-B 级）',
            risk: 'mid',
            score: 'B',
            scoreUnit: '级',
          }
        }
        return {
          result: '营养良好（SGA-A 级）',
          risk: 'low',
          score: 'A',
          scoreUnit: '级',
        }
      },
    },
    {
      id: 'sarc-f',
      name: '肌少症量表 (SARC-F)',
      fullName: '肌少症量表（SARC-F）',
      category: '肌少症',
      version: 'v1.0',
      source: '后台管理系统',
      refSource: 'SARC-F 肌少症快速筛查量表',
      desc: '力量、辅助行走、起立、爬楼梯、跌倒',
      enabled: true,
      resultRules: [
        {
          text: '暂无明显肌少症风险',
          result: '暂无明显肌少症风险',
          match: function (total) {
            return total < 4
          },
        },
        {
          text: '提示肌少症风险',
          result: '提示肌少症风险',
          match: function (total) {
            return total >= 4
          },
        },
      ],
      sections: [
        {
          id: 'sarc',
          title: 'SARC-F 条目',
          items: [
            {
              id: 'strength',
              type: 'radio',
              required: true,
              label: '力量（提举/搬运 10 磅困难程度）',
              options: [
                { value: '0', label: '无困难', score: 0 },
                { value: '1', label: '有些困难', score: 1 },
                { value: '2', label: '很困难或无法完成', score: 2 },
              ],
            },
            {
              id: 'assist',
              type: 'radio',
              required: true,
              label: '辅助行走',
              options: [
                { value: '0', label: '无困难', score: 0 },
                { value: '1', label: '有些困难', score: 1 },
                { value: '2', label: '很困难/需扶助/无法行走', score: 2 },
              ],
            },
            {
              id: 'rise',
              type: 'radio',
              required: true,
              label: '从椅子上起立',
              options: [
                { value: '0', label: '无困难', score: 0 },
                { value: '1', label: '有些困难', score: 1 },
                { value: '2', label: '很困难或需帮助', score: 2 },
              ],
            },
            {
              id: 'climb',
              type: 'radio',
              required: true,
              label: '爬 10 级楼梯',
              options: [
                { value: '0', label: '无困难', score: 0 },
                { value: '1', label: '有些困难', score: 1 },
                { value: '2', label: '很困难或无法完成', score: 2 },
              ],
            },
            {
              id: 'fall',
              type: 'radio',
              required: true,
              label: '过去 1 年跌倒次数',
              options: [
                { value: '0', label: '无', score: 0 },
                { value: '1', label: '1~3 次', score: 1 },
                { value: '2', label: '≥4 次', score: 2 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total >= 4) return { result: '提示肌少症风险', risk: 'high' }
        return { result: '暂无明显肌少症风险', risk: 'low' }
      },
    },
    {
      id: 'preg-weight',
      name: '孕期体重增长评估',
      fullName: '孕期体重增长评估',
      category: '孕产妇',
      version: 'v1.0',
      source: '后台管理系统',
      refSource: '孕期体重增长评估（行业参考）',
      desc: '孕前 BMI、孕周、体重增长与推荐范围比较',
      enabled: true,
      resultRules: [
        { text: '孕期体重增长适宜', result: '孕期体重增长适宜' },
        { text: '孕期体重增长不足', result: '孕期体重增长不足' },
        { text: '孕期体重增长过快', result: '孕期体重增长过快' },
      ],
      sections: [
        {
          id: 'preg',
          title: '体重增长',
          items: [
            {
              id: 'gain',
              type: 'radio',
              required: true,
              label: '相对推荐范围',
              options: [
                { value: '0', label: '在推荐范围内', score: 0 },
                { value: '1', label: '增长不足', score: 1 },
                { value: '2', label: '增长过快', score: 2 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total, answers) {
        if (answers.gain === '1') return { result: '孕期体重增长不足', risk: 'mid' }
        if (answers.gain === '2') return { result: '孕期体重增长过快', risk: 'mid' }
        return { result: '孕期体重增长适宜', risk: 'low' }
      },
    },
    {
      id: 'diet-recall',
      name: '膳食回顾',
      fullName: '膳食回顾',
      category: '膳食评估',
      version: 'v1.0',
      source: '后台管理系统',
      refSource: '24 小时/三日膳食回顾法',
      desc: '近 24 小时或三日膳食摄入回顾',
      enabled: true,
      resultRules: [
        {
          text: '摄入基本达标',
          result: '摄入基本达标',
          match: function (total) {
            return total < 1
          },
        },
        {
          text: '摄入偏低',
          result: '摄入偏低',
          match: function (total) {
            return total === 1
          },
        },
        {
          text: '摄入明显不足',
          result: '摄入明显不足',
          match: function (total) {
            return total >= 2
          },
        },
      ],
      sections: [
        {
          id: 'diet',
          title: '摄入评估',
          items: [
            {
              id: 'intakeLevel',
              type: 'radio',
              required: true,
              label: '总体摄入水平',
              options: [
                { value: '0', label: '达到推荐量的 75% 以上', score: 0 },
                { value: '1', label: '达到推荐量的 50%~75%', score: 1 },
                { value: '2', label: '低于推荐量的 50%', score: 2 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total >= 2) return { result: '摄入明显不足', risk: 'high' }
        if (total === 1) return { result: '摄入偏低', risk: 'mid' }
        return { result: '摄入基本达标', risk: 'low' }
      },
    },
    {
      id: 'physical',
      name: '体格检查',
      fullName: '体格检查',
      category: '体格评估',
      version: 'v1.0',
      source: '后台管理系统',
      refSource: '营养体格检查（行业参考）',
      desc: '皮下脂肪、肌肉消耗、水肿等体格征象',
      enabled: true,
      resultRules: [
        {
          text: '体格检查未见明显异常',
          result: '体格检查未见明显异常',
          match: function (total) {
            return total < 1
          },
        },
        {
          text: '存在营养不良征象',
          result: '存在营养不良征象',
          match: function (total) {
            return total >= 1 && total < 3
          },
        },
        {
          text: '重度营养不良征象',
          result: '重度营养不良征象',
          match: function (total) {
            return total >= 3
          },
        },
      ],
      sections: [
        {
          id: 'physical',
          title: '体格征象',
          items: [
            {
              id: 'sign',
              type: 'radio',
              required: true,
              label: '营养不良体格征象',
              options: [
                { value: '0', label: '无明显消耗', score: 0 },
                { value: '1', label: '轻度脂肪/肌肉消耗', score: 1 },
                { value: '2', label: '中度消耗或轻度水肿', score: 2 },
                { value: '3', label: '重度消耗或明显水肿', score: 3 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total >= 3) return { result: '重度营养不良征象', risk: 'high' }
        if (total >= 1) return { result: '存在营养不良征象', risk: 'mid' }
        return { result: '体格检查未见明显异常', risk: 'low' }
      },
    },
    {
      id: 'mna',
      name: '老年人营养不良风险评估表（MNA）',
      fullName: '老年人营养不良风险评估表（MNA）',
      category: '老年评估',
      version: 'T/CHAS 10-2-12-2020',
      source: '后台管理系统',
      refSource:
        '《国家临床营养专业质控中心关于印发质控工作改进项目行动方案的通知》（T/CHAS 10-2-12-2020）',
      desc: '筛查+评估共 18 项，含蛋白质摄入与人体测量',
      enabled: true,
      resultRules: [
        {
          text: '<17 分：营养不良',
          result: '营养不良',
          match: function (total) {
            return total < 17
          },
        },
        {
          text: '17～23.5 分：营养不良风险',
          result: '营养不良风险',
          match: function (total) {
            return total >= 17 && total < 24
          },
        },
        {
          text: '≥24 分：营养状况正常',
          result: '营养状况正常',
          match: function (total) {
            return total >= 24
          },
        },
      ],
      sections: [
        {
          id: 'screen',
          title: '筛查部分（1～6）',
          items: [
            {
              id: 'food',
              type: 'radio',
              required: true,
              label:
                '既往 3 个月内是否由于食欲下降、消化问题、咀嚼或吞咽困难而摄食减少？',
              options: [
                { value: '0', label: '严重的食欲下降', score: 0 },
                { value: '1', label: '轻度的食欲下降', score: 1 },
                { value: '2', label: '无食欲下降', score: 2 },
              ],
            },
            {
              id: 'wl',
              type: 'radio',
              required: true,
              label: '既往 3 个月内体重下降情况？',
              options: [
                { value: '0', label: '体重丢失超过 3 kg', score: 0 },
                { value: '1', label: '丢失重量不清楚', score: 1 },
                { value: '2', label: '丢失在 1～3 kg 之间', score: 2 },
                { value: '3', label: '无体重下降', score: 3 },
              ],
            },
            {
              id: 'mobility',
              type: 'radio',
              required: true,
              label: '活动能力',
              options: [
                { value: '0', label: '需卧床或长期坐着', score: 0 },
                { value: '1', label: '不依赖床或椅子，但不能外出', score: 1 },
                { value: '2', label: '能独立外出', score: 2 },
              ],
            },
            {
              id: 'stress',
              type: 'radio',
              required: true,
              label: '在过去的 3 个月内，是否遭受精神创伤或急性疾病？',
              options: [
                { value: '0', label: '是', score: 0 },
                { value: '2', label: '否', score: 2 },
              ],
            },
            {
              id: 'neuro',
              type: 'radio',
              required: true,
              label: '神经精神问题',
              options: [
                { value: '0', label: '严重智力减退或抑郁', score: 0 },
                { value: '1', label: '轻度智力减退', score: 1 },
                { value: '2', label: '无精神问题', score: 2 },
              ],
            },
            {
              id: 'bmiItem',
              type: 'radio',
              required: true,
              label:
                '体质指数（BMI）（注：因严重胸、腹水、水肿等无法得到准确 BMI 值时，可用第 18 问小腿围替代）',
              options: [
                { value: 'bmi-0', label: 'BMI < 19', score: 0 },
                { value: 'bmi-1', label: 'BMI 19～21', score: 1 },
                { value: 'bmi-2', label: 'BMI 21～23', score: 2 },
                { value: 'bmi-3', label: 'BMI ≥ 23', score: 3 },
                { value: 'cc-1', label: '无法测 BMI，小腿围 ≥ 31 cm', score: 1 },
                { value: 'cc-0', label: '无法测 BMI，小腿围 < 31 cm', score: 0 },
              ],
            },
          ],
        },
        {
          id: 'assess',
          title: '评估部分（7～18）',
          items: [
            {
              id: 'liveAlone',
              type: 'radio',
              required: true,
              label: '是否独立生活（非居住于养老院或医院）？',
              options: [
                { value: '0', label: '否', score: 0 },
                { value: '1', label: '是', score: 1 },
              ],
            },
            {
              id: 'drugs',
              type: 'radio',
              required: true,
              label: '每天服用三种以上的处方药？',
              options: [
                { value: '0', label: '是', score: 0 },
                { value: '1', label: '否', score: 1 },
              ],
            },
            {
              id: 'ulcer',
              type: 'radio',
              required: true,
              label: '褥疮或皮肤溃疡？',
              options: [
                { value: '0', label: '是', score: 0 },
                { value: '1', label: '否', score: 1 },
              ],
            },
            {
              id: 'meals',
              type: 'radio',
              required: true,
              label: '每天吃几餐完整的餐食？',
              options: [
                { value: '0', label: '1 餐', score: 0 },
                { value: '1', label: '2 餐', score: 1 },
                { value: '2', label: '3 餐', score: 2 },
              ],
            },
            {
              id: 'protein',
              type: 'radio',
              required: true,
              label:
                '蛋白质摄入情况（①每天至少一份（250 ml）奶制品；②每周两份或更多的豆类或鸡蛋；③每天进食肉、鱼或禽）',
              options: [
                { value: '0', label: '0 或 1 个「是」', score: 0 },
                { value: '05', label: '2 个「是」', score: 0.5 },
                { value: '1', label: '3 个「是」', score: 1 },
              ],
            },
            {
              id: 'vegfruit',
              type: 'radio',
              required: true,
              label: '每天进食两份或更多的水果或蔬菜？',
              options: [
                { value: '0', label: '否', score: 0 },
                { value: '1', label: '是', score: 1 },
              ],
            },
            {
              id: 'fluid',
              type: 'radio',
              required: true,
              label: '每天饮水量（包括水、果汁、咖啡、茶、牛奶等）？',
              options: [
                { value: '0', label: '≤3 杯（250 ml/杯）', score: 0 },
                { value: '05', label: '3～5 杯', score: 0.5 },
                { value: '1', label: '>5 杯', score: 1 },
              ],
            },
            {
              id: 'feeding',
              type: 'radio',
              required: true,
              label: '喂养方式？',
              options: [
                { value: '0', label: '无法独立进食', score: 0 },
                { value: '1', label: '独立进食稍有困难', score: 1 },
                { value: '2', label: '完全独立进食', score: 2 },
              ],
            },
            {
              id: 'selfNutri',
              type: 'radio',
              required: true,
              label: '自我评定营养状况',
              options: [
                { value: '0', label: '营养不良', score: 0 },
                { value: '1', label: '不能确定', score: 1 },
                { value: '2', label: '营养良好', score: 2 },
              ],
            },
            {
              id: 'selfHealth',
              type: 'radio',
              required: true,
              label: '与其他相同年龄的人群相比，对自己健康状况的认识如何？',
              options: [
                { value: '0', label: '不太好', score: 0 },
                { value: '05', label: '不清楚', score: 0.5 },
                { value: '1', label: '好', score: 1 },
                { value: '2', label: '较好', score: 2 },
              ],
            },
            {
              id: 'mac',
              type: 'radio',
              required: true,
              label: '上臂围（MAC，cm）',
              options: [
                { value: '0', label: 'MAC < 21', score: 0 },
                { value: '05', label: 'MAC 21～22', score: 0.5 },
                { value: '1', label: 'MAC ≥ 22', score: 1 },
              ],
            },
            {
              id: 'cc',
              type: 'radio',
              required: true,
              label: '腓肠肌围/小腿围（CC，cm）',
              options: [
                { value: '0', label: 'CC < 31', score: 0 },
                { value: '1', label: 'CC ≥ 31', score: 1 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total < 17) {
          return { result: '营养不良', risk: 'high', score: total }
        }
        if (total < 24) {
          return { result: '营养不良风险', risk: 'mid', score: total }
        }
        return { result: '营养状况正常', risk: 'low', score: total }
      },
    },
  ]

  var recordsByPatient = {
    p1: [
      {
        id: 'asr-p1-1',
        templateId: 'pg-sga',
        templateName: '肿瘤患者主观营养评估表',
        surveyTime: '2026-11-08 10:15:00',
        operator: '李营养',
        dept: '临床营养科',
        score: 8,
        result: '中度营养不良',
        risk: 'mid',
        source: '本系统',
        status: '完成',
        signed: false,
        answers: { weightLoss: '2', intake: '2', symptom: '2', activity: '2' },
      },
      {
        id: 'asr-p1-0',
        templateId: 'glim',
        templateName: 'GLIM营养不良诊断2.0',
        surveyTime: '2026-11-05 15:40:00',
        operator: '王营养',
        dept: '内分泌科',
        score: 3,
        result: '重度营养不良',
        risk: 'high',
        source: '本系统',
        status: '完成',
        signed: true,
        answers: { phenotype: '2', etiology: '1' },
      },
    ],
    p5: [
      {
        id: 'asr-p5-1',
        templateId: 'pg-sga',
        templateName: '肿瘤患者主观营养评估表',
        surveyTime: '2026-11-03 09:20:00',
        operator: '周营养',
        dept: '肿瘤科',
        score: 12,
        result: '重度营养不良',
        risk: 'high',
        source: '本系统',
        status: '完成',
        signed: false,
        answers: { weightLoss: '3', intake: '3', symptom: '3', activity: '3' },
      },
    ],
    p8: [
      {
        id: 'asr-p8-1',
        templateId: 'sarc-f',
        templateName: '肌少症量表 (SARC-F)',
        surveyTime: '2026-11-01 11:05:00',
        operator: '王营养',
        dept: '老年科',
        score: 6,
        result: '提示肌少症风险',
        risk: 'high',
        source: '本系统',
        status: '完成',
        signed: true,
        answers: { strength: '2', assist: '1', rise: '1', climb: '1', fall: '1' },
      },
    ],
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj))
  }

  function getTemplates() {
    return templates.filter(function (t) {
      return t.enabled
    })
  }

  function getTemplateById(id) {
    return (
      templates.find(function (t) {
        return t.id === id
      }) || null
    )
  }

  function getRecords(patientId) {
    if (!recordsByPatient[patientId]) recordsByPatient[patientId] = []
    return recordsByPatient[patientId].slice().sort(function (a, b) {
      return a.surveyTime < b.surveyTime ? 1 : -1
    })
  }

  function getRecordById(patientId, recordId) {
    var list = recordsByPatient[patientId] || []
    return (
      list.find(function (r) {
        return r.id === recordId
      }) || null
    )
  }

  function scoreAnswers(template, answers) {
    var total = 0
    var detail = []
    template.sections.forEach(function (sec) {
      sec.items.forEach(function (item) {
        var val = answers[item.id]
        var s = 0
        var optionLabel = '未选'
        if (item.type === 'checkbox') {
          var selected = Array.isArray(val) ? val : []
          var flatOpts = item.options ? item.options.slice() : []
          if (item.optionGroups) {
            item.optionGroups.forEach(function (g) {
              ;(g.options || []).forEach(function (o) {
                flatOpts.push(o)
              })
            })
          }
          if (selected.length) {
            if (item.scoreMode === 'max') {
              selected.forEach(function (v) {
                var o = flatOpts.find(function (x) {
                  return String(x.value) === String(v)
                })
                var os = o ? Number(o.score) || 0 : 0
                if (os > s) s = os
              })
            } else {
              selected.forEach(function (v) {
                var o = flatOpts.find(function (x) {
                  return String(x.value) === String(v)
                })
                s += o ? Number(o.score) || 0 : 0
              })
            }
            optionLabel = selected
              .map(function (v) {
                var o = flatOpts.find(function (x) {
                  return String(x.value) === String(v)
                })
                return o ? o.label : v
              })
              .join('、')
          }
        } else {
          var opt = (item.options || []).find(function (o) {
            return o.value === val
          })
          s = opt ? Number(opt.score) || 0 : 0
          optionLabel = opt ? opt.label : '未选'
        }
        total += s
        detail.push({
          itemId: item.id,
          label: item.label || sec.title,
          optionLabel: optionLabel,
          score: s,
        })
      })
    })
    // 保留一位小数（MNA 含 0.5 分项）
    total = Math.round(total * 10) / 10
    var outcome =
      template.calcResult.length >= 2
        ? template.calcResult(total, answers || {})
        : template.calcResult(total)
    return {
      score: outcome.score != null ? outcome.score : total,
      scoreUnit: outcome.scoreUnit || '分',
      result: outcome.result,
      risk: outcome.risk,
      detail: detail,
    }
  }

  function validateAnswers(template, answers) {
    var missing = []
    template.sections.forEach(function (sec) {
      sec.items.forEach(function (item) {
        if (!item.required) return
        var val = answers[item.id]
        if (item.type === 'checkbox') {
          if (!Array.isArray(val) || !val.length) missing.push(item.label || sec.title)
        } else if (!val) {
          missing.push(item.label || sec.title)
        }
      })
    })
    return missing
  }

  function addRecord(patientId, record) {
    if (!recordsByPatient[patientId]) recordsByPatient[patientId] = []
    recordsByPatient[patientId].unshift(record)
    return record
  }

  function nextNo() {
    return 'ASR' + Date.now().toString().slice(-10)
  }

  global.AssessmentMock = {
    getTemplates: getTemplates,
    getTemplateById: getTemplateById,
    getRecords: getRecords,
    getRecordById: getRecordById,
    scoreAnswers: scoreAnswers,
    validateAnswers: validateAnswers,
    addRecord: addRecord,
    nextNo: nextNo,
    clone: clone,
  }
})(window)
