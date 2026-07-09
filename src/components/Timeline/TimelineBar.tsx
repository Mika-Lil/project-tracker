import { useMemo } from 'react';
import type { SubProject, Task } from '../../types';
import { formatDate, daysUntil } from '../../utils/dateUtils';
import styles from './TimelineBar.module.css';

interface Props {
  subProject: SubProject;
}

interface PositionedTask extends Task {
  pos: number;
  labelAbove: boolean;
}

export function TimelineBar({ subProject }: Props) {
  const { name, deadline, createdAt, tasks } = subProject;

  const timeline = useMemo(() => {
    const start = new Date(createdAt).getTime();
    const end = deadline ? new Date(deadline).getTime() : start + 86400000 * 7;
    const span = Math.max(end - start, 1);

    const positioned: PositionedTask[] = [];
    const occupiedPositions: number[] = [];

    // 1. 有截止日期的任务：按日期定位
    for (const t of tasks) {
      if (!t.deadline) continue;
      const dt = new Date(t.deadline).getTime();
      let pos = ((dt - start) / span) * 100;
      pos = Math.max(5, Math.min(95, pos));
      positioned.push({ ...t, pos, labelAbove: true });
      occupiedPositions.push(pos);
    }

    // 2. 无截止日期的任务：均匀分布
    const noDeadline = tasks.filter(t => !t.deadline);
    const n = noDeadline.length;
    if (n > 0) {
      for (let i = 0; i < n; i++) {
        let pos = 10 + (i / Math.max(n - 1, 1)) * 80; // 10%-90% 均匀分布

        // 微调避免与已有节点重叠（最小间距 4%）
        for (let attempt = 0; attempt < 10; attempt++) {
          const conflict = occupiedPositions.some(p => Math.abs(p - pos) < 4);
          if (!conflict) break;
          pos += 2.5;
          if (pos > 95) pos = 5;
        }
        occupiedPositions.push(pos);
        positioned.push({ ...noDeadline[i], pos, labelAbove: true });
      }
    }

    // 按位置排序
    positioned.sort((a, b) => a.pos - b.pos);

    // 分配标签上下交替（避免标签重叠）
    positioned.forEach((t, i) => {
      t.labelAbove = i % 2 === 0;
    });

    return {
      startDate: formatDate(createdAt),
      endDate: deadline ? formatDate(deadline) : '?',
      daysLeft: deadline ? daysUntil(deadline) : null,
      tasks: positioned,
    };
  }, [createdAt, deadline, tasks]);

  const isOverdue = timeline.daysLeft !== null && timeline.daysLeft < 0;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.name}>{name}</span>
        {timeline.daysLeft !== null && (
          <span className={`${styles.daysBadge} ${isOverdue ? styles.daysBadgeOverdue : timeline.daysLeft <= 3 ? styles.daysBadgeUrgent : styles.daysBadgeNormal}`}>
            {isOverdue ? `已逾期 ${Math.abs(timeline.daysLeft)} 天` : `剩余 ${timeline.daysLeft} 天`}
          </span>
        )}
      </div>

      <div className={styles.barArea}>
        <div className={styles.barTrack} />

        {/* 开始节点 */}
        <div className={styles.nodeStart}>
          <div className={styles.dotStart} />
          <div className={styles.nodeLabel}>
            <div className={styles.nodeTitle}>开始</div>
            <div className={styles.nodeDate}>{timeline.startDate}</div>
          </div>
        </div>

        {/* 任务节点 */}
        {timeline.tasks.map((t) => (
          <div
            key={t.id}
            className={styles.taskNode}
            style={{ left: `${t.pos}%` }}
            title={`${t.isKeyTask ? '⭐ 重点 · ' : ''}${t.content}${t.deadline ? ' · 📅 ' + formatDate(t.deadline) : ''}`}
          >
            <div className={`${styles.taskDot} ${t.status === 'done' ? styles.taskDotDone : styles.taskDotPending}`} />
            <div
              className={`${styles.taskLabel} ${t.status === 'done' ? styles.taskLabelDone : styles.taskLabelPending}`}
              style={{ top: t.labelAbove ? '-26px' : '18px' }}
            >
              <span className={styles.taskContent}>
                {t.isKeyTask && '⭐'}{t.content.length > 12 ? t.content.slice(0, 12) + '…' : t.content}
              </span>
            </div>
          </div>
        ))}

        {tasks.length === 0 && (
          <div className={styles.emptyHint}>暂无任务</div>
        )}

        {/* 结束节点 */}
        <div className={styles.nodeEnd}>
          <div className={styles.dotEnd} />
          <div className={styles.nodeLabel}>
            <div className={styles.nodeTitle}>结束</div>
            <div className={styles.nodeDate}>{timeline.endDate}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
