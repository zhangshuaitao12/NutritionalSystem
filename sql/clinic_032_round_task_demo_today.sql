-- 演示：将未完成的查房任务日期拨到「今天」，便于工作台「待查房」与任务列表「今日」有数据
-- 可按需执行，不影响已完成的 done 任务

UPDATE clinic_round_task
SET task_date = CURDATE(),
    status = CASE WHEN status = 'overdue' THEN 'pending' ELSE status END
WHERE status IN ('pending', 'overdue')
  AND id IN ('rt-t1', 'rt-t2', 'rt-t3', '1aafba13b0894af396d9cf00942acc8a', '325eef5a499746aa818c00641e2dbd36');