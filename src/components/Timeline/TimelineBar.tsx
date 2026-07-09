import { useMemo } from 'react';
import type { SubProject, Task } from '../../types';
import { formatDate, daysUntil } from '../../utils/dateUtils';
import styles from './TimelineBar.module.css';

interface Props {
  subProject: SubProject;
}

export function TimelineBar({ subProject }: Props) {
  const { name, deadline, createdAt, tasks } = subProject;

  // 计算时间跨度
  const timeline = useMemo(() => {
    const start = new Date(createdAt).getTime();
    const end = deadline ? new Date(deadline).getTime() : start + 86400000 * 7; // 无截止日期默认1周
    const span = end - start;

    // 为每个任务计算在时间线上的位置（0-100%）
    const positioned = tasks.map(task => {
      let pos: number;
      if (task.deadline) {
        const t = new Date(task.deadline).getTime();
        pos = span > 0 ? ((t - start) / span) * 100 : 50;
      } else {
        // 无独立截止日期，按创建时间均匀分布
        const t = new Date(task.createdAt).getTime();
        pos = span > 0 ? ((t - start) / span) * 100 : 50;
      }
      // 限制在 2%-98% 之间避免贴边
      pos = Math.max(2, Math.min(98, pos));
      return { ...task, pos };
    });

    // 按位置排序
    positioned.sort((a, b) => a.pos - b.pos);

    return {
      startDate: formatDate(createdAt),
      endDate: deadline ? formatDate(deadline) : '?',
      daysLeft: deadline ? daysUntil(deadline) : null,
      tasks: positioned,
    };
  }, [createdAt, deadline, tasks]);

  const isOverdue = timeline.daysLeft !== null && timeline.daysLeft < 0;
  const hasAnyTask = tasks.length > 0;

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

      {/* 时间线主体 */}
      <div className={styles.barArea}>
        {/* 背景条 */}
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
        {timeline.tasks.map((t, i) => (
          <div
            key={t.id}
            className={styles.taskNode}
            style={{ left: `${t.pos}%` }}
          >
            <div className={`${styles.taskDot} ${t.status === 'done' ? styles.taskDotDone : styles.taskDotPending}`} />
            <div className={`${styles.taskLabel} ${t.status === 'done' ? styles.taskLabelDone : styles.taskLabelPending}`}
                 style={{ top: i % 2 === 0 ? '-28px' : '18px' }}>
              <span className={styles.taskContent}>
                {t.isKeyTask && '⭐ '}{t.content.length > 14 ? t.content.slice(0, 14) + '…' : t.content}
              </span>
            </div>
          </div>
        ))}

        {/* 空任务提示 */}
        {!hasAnyTask && (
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
