/**
 * 营养筛查原型数据
 * 量表模板模拟「后台管理系统」配置下发（后续写入需求文档）
 */
;(function (global) {
  var templates = [
    {
      id: 'nrs2002',
      name: '成年人营养风险筛查表',
      fullName: '成年人营养风险筛查表',
      category: '成人筛查',
      version: 'v1.2',
      source: '后台管理系统',
      refSource: '《2021年质控工作改进目标》（国卫医质量便函〔2021〕51号）',
      desc: '营养状况、疾病严重程度、年龄',
      enabled: true,
      anthropometry: false,
      resultRules: [
        {
          key: 'low',
          text: '患者需每周进行重新筛查。如患者安排进行重大手术，需考虑预防性营养治疗以避免相关风险。',
          match: function (total) {
            return total < 3
          },
        },
        {
          key: 'high',
          text: '患者存在营养风险，需要营养治疗，请通知营养科。',
          match: function (total) {
            return total >= 3
          },
        },
      ],
      sections: [
        {
          id: 'nutrition',
          title: '营养状况受损评分',
          items: [
            {
              id: 'nutritionScore',
              type: 'radio',
              required: true,
              label: '营养状况受损评分',
              options: [
                {
                  value: '0',
                  label: 'BMI ≥ 18.5；近 1～3 个月体重无下降；一周内进食量无变化',
                  score: 0,
                },
                {
                  value: '1',
                  label: '3 个月内体重下降 >5%，或一周内进食量较从前减少 25%～50%',
                  score: 1,
                },
                {
                  value: '2',
                  label: '2 个月内体重下降 >5%，或一周内进食量较从前减少 51%～75%',
                  score: 2,
                },
                {
                  value: '3',
                  label:
                    'BMI < 18.5 kg/m² 且一般情况差，或 1 个月内体重下降 >5%（或 3 个月内体重下降 >15%），或一周内进食量较从前减少 76%～100%',
                  score: 3,
                },
              ],
            },
          ],
        },
        {
          id: 'disease',
          title: '疾病严重程度评分',
          items: [
            {
              id: 'diseaseScore',
              type: 'radio',
              required: true,
              label: '疾病严重程度评分',
              options: [
                {
                  value: '1',
                  label:
                    '髋关节骨折；慢性疾病急性发作或有并发症者；COPD；血液透析；肝硬化；一般恶性肿瘤；糖尿病',
                  score: 1,
                },
                {
                  value: '2',
                  label: '腹部大手术；脑卒中；重度肺炎；血液恶性肿瘤',
                  score: 2,
                },
                {
                  value: '3',
                  label: '颅脑损伤；骨髓移植；ICU 患者（APACHE-II >10 分）',
                  score: 3,
                },
                { value: '0', label: '无以上情况', score: 0 },
              ],
            },
          ],
        },
        {
          id: 'age',
          title: '年龄评分',
          items: [
            {
              id: 'ageScore',
              type: 'radio',
              required: true,
              label: '年龄评分',
              options: [
                { value: '0', label: '年龄 < 70 岁', score: 0 },
                { value: '1', label: '年龄 ≥ 70 岁', score: 1 },
              ],
            },
          ],
        },
      ],
      calcScoreDetail: function (answers) {
        function optScore(itemId) {
          var tpl = templates.find(function (t) {
            return t.id === 'nrs2002'
          })
          var item = null
          tpl.sections.forEach(function (sec) {
            sec.items.forEach(function (it) {
              if (it.id === itemId) item = it
            })
          })
          var opt = item && (item.options || []).find(function (o) {
            return o.value === answers[itemId]
          })
          return {
            score: opt ? Number(opt.score) || 0 : 0,
            label: opt ? opt.label : '未选',
          }
        }
        var n = optScore('nutritionScore')
        var d = optScore('diseaseScore')
        var a = optScore('ageScore')
        var total = n.score + d.score + a.score
        return {
          score: total,
          parts: { nutrition: n.score, disease: d.score, age: a.score },
          detail: [
            {
              itemId: 'nutritionScore',
              label: '营养状况受损',
              optionLabel: n.label,
              score: n.score,
            },
            {
              itemId: 'diseaseScore',
              label: '疾病严重程度',
              optionLabel: d.label,
              score: d.score,
            },
            {
              itemId: 'ageScore',
              label: '年龄',
              optionLabel: a.label,
              score: a.score,
            },
          ],
        }
      },
      calcResult: function (total) {
        if (total >= 3) {
          return {
            result: '患者存在营养风险，需要营养治疗，请通知营养科。',
            risk: 'high',
            advice: '建议启动营养治疗并通知营养科',
          }
        }
        return {
          result:
            '患者需每周进行重新筛查。如患者安排进行重大手术，需考虑预防性营养治疗以避免相关风险。',
          risk: 'low',
          advice: '建议每周复筛',
        }
      },
    },
    {
      id: 'nrs2002-inpatient',
      name: '成年住院患者营养风险筛查表（NRS2002）',
      fullName: '成年住院患者营养风险筛查表（NRS2002）',
      category: '成人筛查',
      version: 'NRS2002',
      source: '后台管理系统',
      refSource:
        '《国家临床营养专业质控中心关于印发质控工作改进项目行动方案的通知》（T/CHAS 10-2-12-2020）',
      desc: '疾病评分、营养状况受损、年龄',
      enabled: true,
      anthropometry: false,
      resultRules: [
        {
          key: 'high',
          text: '患者存在营养风险，需要营养治疗，请通知营养科。',
          match: function (total) {
            return total >= 3
          },
        },
        {
          key: 'low',
          text: '患者需每周进行重新筛查。如患者安排进行重大手术，需考虑预防性营养治疗以避免相关风险。',
          match: function (total) {
            return total < 3
          },
        },
      ],
      sections: [
        {
          id: 'disease',
          title: '（一）疾病评分',
          items: [
            {
              id: 'diseaseScore',
              type: 'radio',
              required: true,
              label: '疾病评分（按营养需要量增加程度）',
              options: [
                {
                  value: '1',
                  label:
                    '营养需要量轻度增加：髋骨折；慢性疾病有急性并发症：肝硬化、慢性阻塞性肺疾病、长期血液透析、糖尿病、一般恶性肿瘤',
                  score: 1,
                },
                {
                  value: '2',
                  label: '营养需要量中度增加：腹部大手术、中风、重症肺炎、血液恶性肿瘤',
                  score: 2,
                },
                {
                  value: '3',
                  label:
                    '营养需要量重度增加：颅脑损伤、骨髓移植、ICU 患者（APACHE 评分>10 分）',
                  score: 3,
                },
                { value: '0', label: '无以上疾病', score: 0 },
              ],
            },
          ],
        },
        {
          id: 'nutrition',
          title: '（二）营养状况受损评分（取 A/B/C 最高分）',
          items: [
            {
              id: 'anthroScore',
              type: 'radio',
              required: true,
              label:
                '营养状况受损评分：人体测量（注：因严重胸、腹水、水肿等无法得到准确 BMI 值时，可用白蛋白替代）',
              options: [
                { value: 'bmi-ok', label: 'BMI ≥ 18.5', score: 0 },
                { value: 'bmi-low', label: 'BMI < 18.5', score: 3 },
                {
                  value: 'alb-ok',
                  label: '无法获得 BMI，白蛋白 ≥ 30 g/L',
                  score: 0,
                },
                {
                  value: 'alb-low',
                  label: '无法获得 BMI，白蛋白 < 30 g/L',
                  score: 3,
                },
              ],
            },
            {
              id: 'weightLossScore',
              type: 'radio',
              required: true,
              label: '营养状况受损评分：近期（1～3 个月）体重是否下降',
              options: [
                { value: '0', label: '否', score: 0 },
                {
                  value: '1',
                  label: '是，3 个月内体重下降 >5%',
                  score: 1,
                },
                {
                  value: '2',
                  label: '是，2 个月内体重下降 >5%',
                  score: 2,
                },
                {
                  value: '3',
                  label: '是，1 个月内体重下降 >5%',
                  score: 3,
                },
              ],
            },
            {
              id: 'intakeReduceScore',
              type: 'radio',
              required: true,
              label: '营养状况受损评分：一周内进食量是否减少',
              options: [
                { value: '0', label: '否', score: 0 },
                {
                  value: '1',
                  label: '是，减少 25%～50%',
                  score: 1,
                },
                {
                  value: '2',
                  label: '是，减少 50%～75%',
                  score: 2,
                },
                {
                  value: '3',
                  label: '是，减少 75%～100%',
                  score: 3,
                },
              ],
            },
          ],
        },
        {
          id: 'age',
          title: '（三）年龄评分',
          items: [
            {
              id: 'ageScore',
              type: 'radio',
              required: true,
              label: '年龄评分',
              options: [
                { value: '0', label: '年龄 < 70 岁', score: 0 },
                { value: '1', label: '年龄 ≥ 70 岁', score: 1 },
              ],
            },
          ],
        },
      ],
      calcScoreDetail: function (answers) {
        function optScore(itemId) {
          var tpl = templates.find(function (t) {
            return t.id === 'nrs2002-inpatient'
          })
          var item = null
          tpl.sections.forEach(function (sec) {
            sec.items.forEach(function (it) {
              if (it.id === itemId) item = it
            })
          })
          var opt =
            item &&
            (item.options || []).find(function (o) {
              return o.value === answers[itemId]
            })
          return {
            score: opt ? Number(opt.score) || 0 : 0,
            label: opt ? opt.label : '未选',
          }
        }
        var anthro = optScore('anthroScore')
        var wl = optScore('weightLossScore')
        var intake = optScore('intakeReduceScore')
        var nutrition = Math.max(anthro.score, wl.score, intake.score)
        var d = optScore('diseaseScore')
        var a = optScore('ageScore')
        var total = d.score + nutrition + a.score
        return {
          score: total,
          parts: {
            disease: d.score,
            nutrition: nutrition,
            anthro: anthro.score,
            weightLoss: wl.score,
            intake: intake.score,
            age: a.score,
          },
          detail: [
            {
              itemId: 'diseaseScore',
              label: '疾病评分',
              optionLabel: d.label,
              score: d.score,
            },
            {
              itemId: 'nutrition',
              label: '营养状况受损（A/B/C 最高分）',
              optionLabel:
                'A ' +
                anthro.score +
                ' / B ' +
                wl.score +
                ' / C ' +
                intake.score,
              score: nutrition,
            },
            {
              itemId: 'ageScore',
              label: '年龄评分',
              optionLabel: a.label,
              score: a.score,
            },
          ],
        }
      },
      calcResult: function (total) {
        if (total >= 3) {
          return {
            result: '患者存在营养风险，需要营养治疗，请通知营养科。',
            risk: 'high',
            advice: '建议启动营养治疗并通知营养科',
          }
        }
        return {
          result:
            '患者需每周进行重新筛查。如患者安排进行重大手术，需考虑预防性营养治疗以避免相关风险。',
          risk: 'low',
          advice: '建议每周复筛',
        }
      },
    },
    {
      id: 'must',
      name: 'MUST',
      fullName: '营养不良通用筛查工具 MUST',
      category: '成人筛查',
      version: 'v1.0',
      source: '后台管理系统',
      refSource: 'BAPEN Malnutrition Universal Screening Tool（MUST）',
      desc: 'BMI、体重丢失、摄入不足',
      enabled: true,
      anthropometry: true,
      resultRules: [
        {
          key: 'low',
          text: '低风险：常规监测。',
          match: function (total) {
            return total === 0
          },
        },
        {
          key: 'mid',
          text: '中风险：观察 3 天，必要时干预。',
          match: function (total) {
            return total === 1
          },
        },
        {
          key: 'high',
          text: '高风险：建议营养治疗与监测。',
          match: function (total) {
            return total >= 2
          },
        },
      ],
      sections: [
        {
          id: 'bmi',
          title: 'BMI',
          items: [
            {
              id: 'bmiScore',
              type: 'radio',
              required: true,
              label: 'BMI 分级',
              options: [
                { value: '0', label: 'BMI > 20', score: 0 },
                { value: '1', label: 'BMI 18.5 ~ 20', score: 1 },
                { value: '2', label: 'BMI < 18.5', score: 2 },
              ],
            },
          ],
        },
        {
          id: 'weightLoss',
          title: '体重丢失',
          items: [
            {
              id: 'wlScore',
              type: 'radio',
              required: true,
              label: '近 3~6 个月非计划体重丢失',
              options: [
                { value: '0', label: '<5%', score: 0 },
                { value: '1', label: '5%~10%', score: 1 },
                { value: '2', label: '>10%', score: 2 },
              ],
            },
          ],
        },
        {
          id: 'intake',
          title: '急性疾病影响',
          items: [
            {
              id: 'intakeScore',
              type: 'radio',
              required: true,
              label: '因急性疾病预计 ≥5 天几乎无营养摄入',
              options: [
                { value: '0', label: '否', score: 0 },
                { value: '2', label: '是', score: 2 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total >= 2) return { result: '高风险', risk: 'high', advice: '建议营养治疗与监测' }
        if (total === 1) return { result: '中风险', risk: 'mid', advice: '观察 3 天，必要时干预' }
        return { result: '低风险', risk: 'low', advice: '常规监测' }
      },
    },
    {
      id: 'mna-sf',
      name: 'MNA-SF',
      fullName: '简易微型营养评定 MNA-SF',
      category: '老年筛查',
      version: 'v1.1',
      source: '后台管理系统',
      refSource: 'Mini Nutritional Assessment Short Form（MNA-SF）',
      desc: '食量、体重、活动、心理创伤/急性病、精神心理、BMI',
      enabled: true,
      anthropometry: true,
      resultRules: [
        {
          key: 'low',
          text: '营养正常（12~14 分）：定期复评。',
          match: function (total) {
            return total >= 12
          },
        },
        {
          key: 'mid',
          text: '营养不良风险（8~11 分）：建议完善评估并干预。',
          match: function (total) {
            return total >= 8 && total < 12
          },
        },
        {
          key: 'high',
          text: '营养不良（0~7 分）：建议营养治疗。',
          match: function (total) {
            return total < 8
          },
        },
      ],
      sections: [
        {
          id: 'sf',
          title: '筛查条目',
          items: [
            {
              id: 'food',
              type: 'radio',
              required: true,
              label: '过去 3 个月因食欲减退、消化问题等导致进食减少',
              options: [
                { value: '0', label: '严重减少', score: 0 },
                { value: '1', label: '中度减少', score: 1 },
                { value: '2', label: '没有减少', score: 2 },
              ],
            },
            {
              id: 'wl',
              type: 'radio',
              required: true,
              label: '过去 3 个月体重下降',
              options: [
                { value: '0', label: '>3kg', score: 0 },
                { value: '1', label: '不知道', score: 1 },
                { value: '2', label: '1~3kg', score: 2 },
                { value: '3', label: '没有下降', score: 3 },
              ],
            },
            {
              id: 'mobility',
              type: 'radio',
              required: true,
              label: '活动能力',
              options: [
                { value: '0', label: '卧床或坐椅', score: 0 },
                { value: '1', label: '能下床/离椅但不能外出', score: 1 },
                { value: '2', label: '可以外出', score: 2 },
              ],
            },
            {
              id: 'stress',
              type: 'radio',
              required: true,
              label: '过去 3 个月有精神创伤或急性疾病',
              options: [
                { value: '0', label: '有', score: 0 },
                { value: '2', label: '没有', score: 2 },
              ],
            },
            {
              id: 'neuro',
              type: 'radio',
              required: true,
              label: '神经精神问题',
              options: [
                { value: '0', label: '严重痴呆或抑郁', score: 0 },
                { value: '1', label: '轻度痴呆', score: 1 },
                { value: '2', label: '没有精神心理问题', score: 2 },
              ],
            },
            {
              id: 'bmiItem',
              type: 'radio',
              required: true,
              label: 'BMI',
              options: [
                { value: '0', label: 'BMI < 19', score: 0 },
                { value: '1', label: 'BMI 19 ~ <21', score: 1 },
                { value: '2', label: 'BMI 21 ~ <23', score: 2 },
                { value: '3', label: 'BMI ≥ 23', score: 3 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total >= 12) return { result: '营养正常', risk: 'low', advice: '定期复评' }
        if (total >= 8) return { result: '营养不良风险', risk: 'mid', advice: '建议完善评估并干预' }
        return { result: '营养不良', risk: 'high', advice: '建议营养治疗' }
      },
    },
    {
      id: 'mna-sf-chas',
      name: '微型营养筛查表（MNA-SF）',
      fullName: '微型营养筛查表（MNA-SF）',
      category: '老年筛查',
      version: 'T/CHAS 10-2-12-2020',
      source: '后台管理系统',
      refSource:
        '《国家临床营养专业质控中心关于印发质控工作改进项目行动方案的通知》（T/CHAS 10-2-12-2020）',
      desc: '摄食、体重、活动、急性病/创伤、神经精神、BMI',
      enabled: true,
      anthropometry: true,
      resultRules: [
        {
          key: 'normal',
          text: '12～14 分：营养状况正常',
          result: '营养状况正常',
          match: function (total) {
            return total >= 12
          },
        },
        {
          key: 'risk',
          text: '8～11 分：营养不良风险',
          result: '营养不良风险',
          match: function (total) {
            return total >= 8 && total < 12
          },
        },
        {
          key: 'mal',
          text: '0～7 分：营养不良',
          result: '营养不良',
          match: function (total) {
            return total < 8
          },
        },
      ],
      sections: [
        {
          id: 'mna',
          title: '筛查条目',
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
                '体质指数（BMI）（注：因严重胸腹水、水肿等无法得到准确 BMI 时，可用小腿围替代）',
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
      ],
      calcResult: function (total) {
        if (total >= 12) {
          return { result: '营养状况正常', risk: 'low', advice: '定期复评' }
        }
        if (total >= 8) {
          return {
            result: '营养不良风险',
            risk: 'mid',
            advice: '建议完善评估并干预',
          }
        }
        return { result: '营养不良', risk: 'high', advice: '建议营养治疗' }
      },
    },
    {
      id: 'pons',
      name: 'PONS',
      fullName: '围术期营养筛查 PONS',
      category: '围术期',
      version: 'v1.0',
      source: '后台管理系统',
      refSource: 'Perioperative Nutrition Screen（PONS）',
      desc: 'BMI、6 月体重下降、一周摄入、白蛋白',
      enabled: true,
      anthropometry: true,
      resultRules: [
        {
          key: 'low',
          text: '暂无围术期营养风险：按常规围术期管理。',
          match: function (total) {
            return total < 1
          },
        },
        {
          key: 'high',
          text: '有围术期营养风险：建议围术期营养支持。',
          match: function (total) {
            return total >= 1
          },
        },
      ],
      sections: [
        {
          id: 'pons',
          title: '筛查条目',
          items: [
            {
              id: 'bmi',
              type: 'radio',
              required: true,
              label: 'BMI < 18.5 或 > 25',
              options: [
                { value: '0', label: '否', score: 0 },
                { value: '1', label: '是', score: 1 },
              ],
            },
            {
              id: 'wl6m',
              type: 'radio',
              required: true,
              label: '近 6 个月体重下降 >10%',
              options: [
                { value: '0', label: '否', score: 0 },
                { value: '1', label: '是', score: 1 },
              ],
            },
            {
              id: 'intake1w',
              type: 'radio',
              required: true,
              label: '近 1 周摄入量 <50%',
              options: [
                { value: '0', label: '否', score: 0 },
                { value: '1', label: '是', score: 1 },
              ],
            },
            {
              id: 'alb',
              type: 'radio',
              required: true,
              label: '术前白蛋白 <30 g/L',
              options: [
                { value: '0', label: '否', score: 0 },
                { value: '1', label: '是', score: 1 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total >= 1) return { result: '有围术期营养风险', risk: 'high', advice: '建议围术期营养支持' }
        return { result: '暂无围术期营养风险', risk: 'low', advice: '按常规围术期管理' }
      },
    },
    {
      id: 'nutric',
      name: 'Nutric',
      fullName: '重症营养风险 Nutric',
      category: '重症',
      version: 'v1.0',
      source: '后台管理系统',
      refSource: 'Nutrition Risk in the Critically Ill（NUTRIC）',
      desc: '年龄、APACHE、器官衰竭、并发症、ICU 时间等',
      enabled: true,
      anthropometry: false,
      resultRules: [
        {
          key: 'low',
          text: '低营养风险：常规监测。',
          match: function (total) {
            return total < 5
          },
        },
        {
          key: 'high',
          text: '高营养风险（≥5 分，不含 IL-6）：建议尽早启动营养支持。',
          match: function (total) {
            return total >= 5
          },
        },
      ],
      sections: [
        {
          id: 'nutric',
          title: '筛查条目',
          items: [
            {
              id: 'age',
              type: 'radio',
              required: true,
              label: '年龄',
              options: [
                { value: '0', label: '<50', score: 0 },
                { value: '1', label: '50~74', score: 1 },
                { value: '2', label: '≥75', score: 2 },
              ],
            },
            {
              id: 'apache',
              type: 'radio',
              required: true,
              label: 'APACHE II',
              options: [
                { value: '0', label: '<15', score: 0 },
                { value: '1', label: '15~19', score: 1 },
                { value: '2', label: '20~27', score: 2 },
                { value: '3', label: '≥28', score: 3 },
              ],
            },
            {
              id: 'sofa',
              type: 'radio',
              required: true,
              label: 'SOFA',
              options: [
                { value: '0', label: '<6', score: 0 },
                { value: '1', label: '6~9', score: 1 },
                { value: '2', label: '≥10', score: 2 },
              ],
            },
            {
              id: 'comorbid',
              type: 'radio',
              required: true,
              label: '合并症数',
              options: [
                { value: '0', label: '0~1', score: 0 },
                { value: '1', label: '≥2', score: 1 },
              ],
            },
            {
              id: 'icuDays',
              type: 'radio',
              required: true,
              label: '入院至 ICU 天数',
              options: [
                { value: '0', label: '0~1 天', score: 0 },
                { value: '1', label: '≥2 天', score: 1 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total >= 5) return { result: '高营养风险', risk: 'high', advice: '建议尽早启动营养支持' }
        return { result: '低营养风险', risk: 'low', advice: '常规监测' }
      },
    },
    {
      id: 'child-nrs',
      name: '儿童营养风险筛查表',
      fullName: '儿童营养风险筛查表',
      category: '儿童',
      version: 'v1.0',
      source: '后台管理系统',
      refSource: '儿童住院患者营养风险筛查实践规范（行业参考）',
      desc: '疾病风险、饮食、体重变化、人体测量',
      enabled: true,
      anthropometry: true,
      resultRules: [
        {
          key: 'low',
          text: '低风险：常规随访。',
          match: function (total) {
            return total < 1
          },
        },
        {
          key: 'mid',
          text: '潜在风险：加强监测。',
          match: function (total) {
            return total >= 1 && total < 3
          },
        },
        {
          key: 'high',
          text: '有营养风险（≥3 分）：建议儿童营养评估。',
          match: function (total) {
            return total >= 3
          },
        },
      ],
      sections: [
        {
          id: 'child',
          title: '筛查条目',
          items: [
            {
              id: 'disease',
              type: 'radio',
              required: true,
              label: '疾病营养风险',
              options: [
                { value: '0', label: '低风险疾病', score: 0 },
                { value: '1', label: '中风险疾病', score: 1 },
                { value: '2', label: '高风险疾病', score: 2 },
              ],
            },
            {
              id: 'intake',
              type: 'radio',
              required: true,
              label: '近期饮食摄入',
              options: [
                { value: '0', label: '良好', score: 0 },
                { value: '1', label: '减少', score: 1 },
                { value: '2', label: '明显减少/禁食', score: 2 },
              ],
            },
            {
              id: 'growth',
              type: 'radio',
              required: true,
              label: '体重/生长变化',
              options: [
                { value: '0', label: '稳定/增长', score: 0 },
                { value: '1', label: '增长缓慢', score: 1 },
                { value: '2', label: '下降', score: 2 },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total >= 3) return { result: '有营养风险', risk: 'high', advice: '建议儿童营养评估' }
        if (total >= 1) return { result: '潜在风险', risk: 'mid', advice: '加强监测' }
        return { result: '低风险', risk: 'low', advice: '常规随访' }
      },
    },
    {
      id: 'stamp',
      name: '儿科营养不良筛查表（STAMP）',
      fullName: '儿科营养不良筛查表（STAMP）',
      category: '儿童',
      version: 'T/CHAS 10-2-12-2020',
      source: '后台管理系统',
      refSource:
        '《国家临床营养专业质控中心关于印发质控工作改进项目行动方案的通知》（T/CHAS 10-2-12-2020）',
      desc: '诊断影响、营养摄入、生长发育',
      enabled: true,
      anthropometry: true,
      resultRules: [
        {
          key: 'high',
          text: '高风险（≥4 分）：须进行干预，请临床营养师会诊，并监测营养治疗方案进程。',
          result: '高风险',
          match: function (total) {
            return total >= 4
          },
        },
        {
          key: 'mid',
          text: '中等风险（2~3 分）：须连续 3 天监测营养摄入状况，3 天后再行 STAMP 筛查，并按需调整营养治疗方案。',
          result: '中等风险',
          match: function (total) {
            return total >= 2 && total <= 3
          },
        },
        {
          key: 'low',
          text: '低风险（0~1 分）：可继续常规临床治疗，住院儿童每周重复进行 STAMP 筛查，并按需调整营养治疗方案。',
          result: '低风险',
          match: function (total) {
            return total <= 1
          },
        },
      ],
      sections: [
        {
          id: 'diagnosis',
          title: '（一）主要诊断',
          items: [
            {
              id: 'diagnosisDiseases',
              type: 'checkbox',
              required: true,
              scoreMode: 'max',
              label: '主要诊断：所诊断的疾病是否有营养影响（可多选，按最高分计）',
              optionGroups: [
                {
                  title: '没有：',
                  options: [
                    { value: 'd0-minor-surgery', label: '小手术（门诊性手术）', score: 0 },
                    { value: 'd0-diagnostic', label: '诊断性操作/检查', score: 0 },
                  ],
                },
                {
                  title: '可能有：',
                  options: [
                    { value: 'd2-appendicitis', label: '急性阑尾炎', score: 2 },
                    { value: 'd2-local-peritonitis', label: '局限性腹膜炎', score: 2 },
                    { value: 'd2-inguinal-hernia', label: '腹股沟疝', score: 2 },
                    { value: 'd2-epispadias', label: '尿道上/下裂', score: 2 },
                    { value: 'd2-nephrostomy', label: '肾造瘘', score: 2 },
                    { value: 'd2-liver-benign', label: '肝脏良性肿瘤', score: 2 },
                    { value: 'd2-hemangioma', label: '血管/脉管瘤', score: 2 },
                    { value: 'd2-infant-hepatitis', label: '婴儿肝炎综合征', score: 2 },
                    { value: 'd2-gerd', label: '胃食管反流病', score: 2 },
                    { value: 'd2-acute-diarrhea', label: '急性腹泻', score: 2 },
                    { value: 'd2-myocarditis', label: '心肌炎', score: 2 },
                    { value: 'd2-asd', label: '房间隔缺损', score: 2 },
                    { value: 'd2-pda', label: '动脉导管未闭', score: 2 },
                    { value: 'd2-pneumonia', label: '肺炎', score: 2 },
                    { value: 'd2-asthma', label: '支气管哮喘', score: 2 },
                    { value: 'd2-acute-nephritis', label: '急性肾炎', score: 2 },
                    { value: 'd2-anemia', label: '贫血', score: 2 },
                    { value: 'd2-epilepsy', label: '癫痫', score: 2 },
                    { value: 'd2-allergic-purpura', label: '过敏性紫癜', score: 2 },
                    { value: 'd2-itp', label: '血小板减少性紫癜', score: 2 },
                    { value: 'd2-kawasaki', label: '川崎病', score: 2 },
                    { value: 'd2-ra', label: '类风湿关节炎', score: 2 },
                    { value: 'd2-immunodeficiency', label: '免疫缺陷病', score: 2 },
                    { value: 'd2-leukemia', label: '急性白血病', score: 2 },
                    { value: 'd2-solid-tumor', label: '实体瘤', score: 2 },
                    { value: 'd2-tumor-remission', label: '治疗缓解期肿瘤', score: 2 },
                    { value: 'd2-mild-allergy', label: '轻度食物过敏/不耐受', score: 2 },
                    { value: 'd2-lead', label: '铅中毒', score: 2 },
                    { value: 'd2-gastritis', label: '胃炎', score: 2 },
                    { value: 'd2-ulcer', label: '消化性溃疡', score: 2 },
                    { value: 'd2-chd', label: '先心病', score: 2 },
                    { value: 'd2-cns-infection', label: '中枢感染', score: 2 },
                    { value: 'd2-cp', label: '脑性瘫痪', score: 2 },
                  ],
                },
                {
                  title: '一定有：',
                  options: [
                    { value: 'd3-esophageal-atresia', label: '食道闭锁', score: 3 },
                    { value: 'd3-hiatal-hernia', label: '食道裂孔疝', score: 3 },
                    { value: 'd3-esophageal-stenosis', label: '食道严重狭窄', score: 3 },
                    { value: 'd3-diaphragmatic-hernia', label: '膈疝', score: 3 },
                    { value: 'd3-diaphragmatic-eventration', label: '膈膨升', score: 3 },
                    { value: 'd3-ileus', label: '肠梗阻', score: 3 },
                    { value: 'd3-intestinal-atresia', label: '肠闭锁', score: 3 },
                    { value: 'd3-bowel-resection', label: '肠切除吻合术', score: 3 },
                    { value: 'd3-meckel', label: '美克尔憩室', score: 3 },
                    { value: 'd3-nec', label: '新生儿坏死性小肠结肠炎', score: 3 },
                    { value: 'd3-hirschsprung', label: '先天性巨结肠/肠神经元发育不良', score: 3 },
                    { value: 'd3-diffuse-peritonitis', label: '弥散性全腹膜炎', score: 3 },
                    { value: 'd3-gi-perforation', label: '消化道穿孔', score: 3 },
                    { value: 'd3-anorectal', label: '中高位无肛、肠造瘘', score: 3 },
                    { value: 'd3-biliary-atresia', label: '胆道闭锁', score: 3 },
                    { value: 'd3-choledochal-cyst', label: '胆总管囊肿', score: 3 },
                    { value: 'd3-omphalocele', label: '脐膨出/腹裂', score: 3 },
                    { value: 'd3-gi-stoma', label: '消化道造瘘', score: 3 },
                    { value: 'd3-short-bowel', label: '短肠综合征', score: 3 },
                    { value: 'd3-empyema', label: '脓胸', score: 3 },
                    { value: 'd3-chylous', label: '乳糜胸/腹', score: 3 },
                    { value: 'd3-complex-chd', label: '复杂先心病/法洛四联症', score: 3 },
                    { value: 'd3-pericarditis-postop', label: '缩窄性心包炎术后', score: 3 },
                    { value: 'd3-teratoma', label: '畸胎瘤', score: 3 },
                    { value: 'd3-ibd', label: '炎症性肠病', score: 3 },
                    { value: 'd3-chronic-diarrhea', label: '慢性腹泻', score: 3 },
                    { value: 'd3-pancreatitis', label: '急性胰腺炎', score: 3 },
                    { value: 'd3-gi-bleed', label: '消化道出血', score: 3 },
                    { value: 'd3-feeding-difficulty', label: '摄食困难', score: 3 },
                    { value: 'd3-chronic-liver', label: '慢性肝病', score: 3 },
                    { value: 'd3-resp-failure', label: '呼吸衰竭', score: 3 },
                    { value: 'd3-severe-pneumonia', label: '重症肺炎', score: 3 },
                    { value: 'd3-chronic-myocarditis', label: '慢性心肌炎', score: 3 },
                    { value: 'd3-chf', label: '慢性心功能不全', score: 3 },
                    { value: 'd3-cns-infection', label: '中枢感染', score: 3 },
                    { value: 'd3-nephrotic', label: '肾病综合征', score: 3 },
                    { value: 'd3-renal-failure', label: '肾功能衰竭', score: 3 },
                    { value: 'd3-chronic-nephritis', label: '慢性肾炎', score: 3 },
                    { value: 'd3-diabetes', label: '糖尿病', score: 3 },
                    { value: 'd3-imd', label: '遗传代谢性疾病', score: 3 },
                    { value: 'd3-leukemia', label: '急性白血病', score: 3 },
                    { value: 'd3-solid-tumor', label: '实体瘤', score: 3 },
                    { value: 'd3-severe-allergy', label: '严重食物过敏/不耐受', score: 3 },
                    { value: 'd3-burn', label: '烧伤', score: 3 },
                    { value: 'd3-trauma', label: '创伤/多发伤', score: 3 },
                    { value: 'd3-cirrhosis', label: '肝硬化', score: 3 },
                    { value: 'd3-bmt', label: '骨髓移植', score: 3 },
                    { value: 'd3-preterm', label: '早产儿', score: 3 },
                    { value: 'd3-tumor-active', label: '积极治疗中的肿瘤', score: 3 },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'intake',
          title: '（二）营养摄入量',
          items: [
            {
              id: 'intakeScore',
              type: 'radio',
              required: true,
              label: '营养摄入量',
              options: [
                {
                  value: '0',
                  label: '饮食无变化且营养摄入良好',
                  score: 0,
                },
                {
                  value: '2',
                  label: '饮食摄入量减少一半以上',
                  score: 2,
                },
                {
                  value: '3',
                  label: '无饮食摄入',
                  score: 3,
                },
              ],
            },
          ],
        },
        {
          id: 'growth',
          title: '（三）生长发育',
          items: [
            {
              id: 'growthScore',
              type: 'radio',
              required: true,
              label:
                '生长发育（注：生长发育情况评分，0～5 岁采用年龄的体重评价，5～18 岁采用年龄的 BMI 评价，均采用 WHO 2007 年标准）',
              options: [
                {
                  value: 'lte5-0',
                  label: '年龄≤5岁：年龄的体重，Z值∈(-2,2)',
                  score: 0,
                },
                {
                  value: 'lte5-1',
                  label: '年龄≤5岁：年龄的体重，Z值∈(-3,-2]或[2,3)',
                  score: 1,
                },
                {
                  value: 'lte5-3',
                  label: '年龄≤5岁：年龄的体重，Z值∈(-∞,-3]或[3,+∞)',
                  score: 3,
                },
                {
                  value: 'gt5-0',
                  label: '年龄>5岁：年龄的BMI，Z值∈(-2,1)',
                  score: 0,
                },
                {
                  value: 'gt5-1',
                  label: '年龄>5岁：年龄的BMI，Z值∈(-3,-2]或[1,2)',
                  score: 1,
                },
                {
                  value: 'gt5-3',
                  label: '年龄>5岁：年龄的BMI，Z值∈(-∞,-3]或[2,+∞)',
                  score: 3,
                },
              ],
            },
          ],
        },
      ],
      calcResult: function (total) {
        if (total >= 4) {
          return {
            result: '高风险',
            risk: 'high',
            advice: '须进行干预，请临床营养师会诊，并监测营养治疗方案进程。',
          }
        }
        if (total >= 2) {
          return {
            result: '中等风险',
            risk: 'mid',
            advice: '须连续 3 天监测营养摄入状况，3 天后再行 STAMP 筛查，并按需调整营养治疗方案。',
          }
        }
        return {
          result: '低风险',
          risk: 'low',
          advice: '可继续常规临床治疗，住院儿童每周重复进行 STAMP 筛查，并按需调整营养治疗方案。',
        }
      },
    },
  ]

  /** 按患者预置的筛查历史（原型） */
  var recordsByPatient = {
    p1: [
      {
        id: 'scr-p1-1',
        templateId: 'nrs2002',
        templateName: '成年人营养风险筛查表',
        surveyTime: '2026-11-07 09:20:00',
        operator: '李营养',
        dept: '内分泌科',
        score: 4,
        result: '患者存在营养风险，需要营养治疗，请通知营养科。',
        risk: 'high',
        source: '本系统',
        status: '完成',
        signed: false,
        synced: true,
        anthropometry: null,
        answers: { nutritionScore: '2', diseaseScore: '1', ageScore: '1' },
      },
      {
        id: 'scr-p1-0',
        templateId: 'must',
        templateName: 'MUST',
        surveyTime: '2026-11-03 14:05:00',
        operator: '王营养',
        dept: '内分泌科',
        score: 2,
        result: '高风险',
        risk: 'high',
        source: '本系统',
        status: '待审核',
        signed: false,
        synced: false,
        anthropometry: { height: 168, weight: 53.5, bmi: 18.95 },
        answers: { bmiScore: '1', wlScore: '1', intakeScore: '0' },
      },
    ],
    p2: [
      {
        id: 'scr-p2-1',
        templateId: 'nrs2002',
        templateName: '成年人营养风险筛查表',
        surveyTime: '2026-11-06 10:12:00',
        operator: '王营养',
        dept: '普外科',
        score: 2,
        result: '患者需每周进行重新筛查。如患者安排进行重大手术，需考虑预防性营养治疗以避免相关风险。',
        risk: 'low',
        source: '本系统',
        status: '完成',
        signed: true,
        synced: true,
        anthropometry: null,
        answers: { nutritionScore: '1', diseaseScore: '1', ageScore: '0' },
      },
    ],
    p3: [
      {
        id: 'scr-p3-1',
        templateId: 'nutric',
        templateName: 'Nutric',
        surveyTime: '2026-10-29 08:40:00',
        operator: '李营养',
        dept: 'ICU',
        score: 6,
        result: '高营养风险',
        risk: 'high',
        source: '本系统',
        status: '完成',
        signed: true,
        synced: true,
        anthropometry: null,
        answers: { age: '1', apache: '2', sofa: '1', comorbid: '1', icuDays: '1' },
      },
    ],
    p5: [
      {
        id: 'scr-p5-1',
        templateId: 'nrs2002',
        templateName: '成年人营养风险筛查表',
        surveyTime: '2026-11-02 11:00:00',
        operator: '周营养',
        dept: '肿瘤科',
        score: 5,
        result: '患者存在营养风险，需要营养治疗，请通知营养科。',
        risk: 'high',
        source: '本系统',
        status: '完成',
        signed: false,
        synced: true,
        anthropometry: null,
        answers: { nutritionScore: '3', diseaseScore: '2', ageScore: '0' },
      },
    ],
    p8: [
      {
        id: 'scr-p8-1',
        templateId: 'mna-sf',
        templateName: 'MNA-SF',
        surveyTime: '2026-10-31 15:30:00',
        operator: '王营养',
        dept: '老年科',
        score: 7,
        result: '营养不良',
        risk: 'high',
        source: '本系统',
        status: '完成',
        signed: true,
        synced: true,
        anthropometry: { height: 155, weight: 42, bmi: 17.48 },
        answers: { food: '1', wl: '0', mobility: '1', stress: '0', neuro: '1', bmiItem: '0' },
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
    return templates.find(function (t) {
      return t.id === id
    }) || null
  }

  function getRecords(patientId) {
    if (!recordsByPatient[patientId]) recordsByPatient[patientId] = []
    return recordsByPatient[patientId].slice().sort(function (a, b) {
      return a.surveyTime < b.surveyTime ? 1 : -1
    })
  }

  function getRecordById(patientId, recordId) {
    var list = recordsByPatient[patientId] || []
    return list.find(function (r) {
      return r.id === recordId
    }) || null
  }

  function calcBmi(heightCm, weightKg) {
    var h = Number(heightCm)
    var w = Number(weightKg)
    if (!h || !w || h <= 0) return ''
    var bmi = w / Math.pow(h / 100, 2)
    return Math.round(bmi * 100) / 100
  }

  function scoreAnswers(template, answers) {
    if (template.calcScoreDetail) {
      var custom = template.calcScoreDetail(answers || {})
      var outcome = template.calcResult(custom.score)
      return {
        score: custom.score,
        result: outcome.result,
        risk: outcome.risk,
        advice: outcome.advice,
        detail: custom.detail,
        parts: custom.parts,
      }
    }
    var total = 0
    var detail = []
    template.sections.forEach(function (sec) {
      sec.items.forEach(function (item) {
        var val = answers[item.id]
        var s = 0
        var optionLabel = '-'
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
              s = Number(item.groupScore) || 0
            }
            optionLabel = selected
              .map(function (v) {
                var o = flatOpts.find(function (x) {
                  return String(x.value) === String(v)
                })
                return o ? o.label : v
              })
              .join('、')
          } else {
            optionLabel = '未选'
          }
        } else {
          var opt = (item.options || []).find(function (o) {
            return o.value === val
          })
          s = opt ? Number(opt.score) || 0 : 0
          optionLabel = opt ? opt.label : '-'
        }
        total += s
        detail.push({
          itemId: item.id,
          label: item.label,
          value: val || '',
          optionLabel: optionLabel,
          score: s,
        })
      })
    })
    var out = template.calcResult(total)
    return {
      score: total,
      result: out.result,
      risk: out.risk,
      advice: out.advice,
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
          if (!Array.isArray(val) || !val.length) missing.push(item.label)
        } else if (!val) {
          missing.push(item.label)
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

  function nextScrNo() {
    return 'SCR' + Date.now().toString().slice(-10)
  }

  global.ScreeningMock = {
    getTemplates: getTemplates,
    getTemplateById: getTemplateById,
    getRecords: getRecords,
    getRecordById: getRecordById,
    calcBmi: calcBmi,
    scoreAnswers: scoreAnswers,
    validateAnswers: validateAnswers,
    addRecord: addRecord,
    nextScrNo: nextScrNo,
    clone: clone,
  }
})(window)
