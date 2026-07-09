import { useProjects } from '../../hooks/useProjects';
import { useMemo } from 'react';
import { formatDate, daysUntil } from '../../utils/dateUtils';
import type { TimelineEntry } from '../../hooks/useTimeline';
import type { Project } from '../../types';
import styles from './TimelineCard.module.css';

interface Props {
  entry: TimelineEntry;
}

export function TimelineCard({ entry }: Props) {
  const { selectProject } = useProjects();
  const { project, pendingGroups, doneGroups, keyTasks, trafficLight, daysLeft, isOverdue, pendingCount, effectiveDeadline } = entry;

  const borderClass = {
    red: styles.cardRed,
    yellow: styles.cardYellow,
    green: styles.cardGreen,
    gray: styles.cardGray,
  }[trafficLight];

  const keyTaskIds = new Set(keyTasks.map(k => k.task.id));

  // 子项目 deadline 查找表
  const spDeadlines = useMemo(() => {
    const map: Record<string, string | null> = {};
    for (const sp of project.subProjects) {
      map[sp.id] = sp.deadline;
    }
    return map;
  }, [project.subProjects]);

  return (
    <div
      className={`${styles.card} ${borderClass}`}
      onClick={() => selectProject(project.id)}
    >
      <div className={styles.header}>
        <span className={styles.projectName}>
          {project.color && (
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: project.color, marginRight: 6 }} />
          )}
          {project.name}
        </span>
        <span className={`${styles.deadline} ${isOverdue ? styles.deadlineRed : ''}`}>
          {effectiveDeadline ? `📅 ${formatDate(effectiveDeadline)}` : '📅 无截止日期'}
        </span>
      </div>

      {/* 按子项目分组展示待完成任务 */}
      {pendingGroups.length > 0 ? (
        <div className={styles.taskGroups}>
          {pendingGroups.map(group => (
            <div key={group.subProjectId} className={styles.taskGroup}>
              <div className={styles.groupLabel}>
                {group.subProjectName}
                {spDeadlines[group.subProjectId] && (
                  <span className={styles.groupDeadline}>📅 {formatDate(spDeadlines[group.subProjectId]!)}</span>
                )}
              </div>
              <div className={styles.keyTasks}>
                {group.tasks.map(t => (
                  <span key={t.task.id} className={styles.taskBadgePendingFull}>
                    {keyTaskIds.has(t.task.id) ? '⭐' : '○'} {t.task.content.slice(0, 20)}{t.task.content.length > 20 ? '…' : ''}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.keyTasks}>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>暂无任务，点击添加</span>
        </div>
      )}

      {/* 已完成任务（折叠） */}
      {doneGroups.length > 0 && (
        <details className={styles.doneDetails}>
          <summary className={styles.doneSummary}>
            已完成 ({doneGroups.reduce((sum, g) => sum + g.tasks.length, 0)} 项)
          </summary>
          {doneGroups.map(group => (
            <div key={group.subProjectId} className={styles.taskGroup}>
              <div className={styles.groupLabelDone}>{group.subProjectName}</div>
              <div className={styles.keyTasks}>
                {group.tasks.map(t => (
                  <span key={t.task.id} className={styles.taskBadgeDoneFull}>
                    ✅ {t.task.content.slice(0, 20)}{t.task.content.length > 20 ? '…' : ''}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </details>
      )}

      {/* 底部状态栏 */}
      <div className={`${styles.daysLeft} ${isOverdue || (daysLeft <= 3 && daysLeft >= 0) ? styles.daysLeftWarning : ''}`}>
        {isOverdue
          ? `🔴 已逾期 ${Math.abs(daysLeft)} 天 · ${pendingCount} 项待完成`
          : !effectiveDeadline
            ? `⚪ 未设截止日期 · ${pendingCount} 项待完成`
            : trafficLight === 'green' && keyTasks.length > 0
              ? `🟢 重点全部完成 · ${pendingCount} 项待完成`
              : trafficLight === 'gray' && keyTasks.length === 0 && pendingCount > 0
                ? `⚪ 未设重点 · ${pendingCount} 项待完成 · 还有 ${daysLeft} 天`
                : `${pendingCount > 0 ? `📌 ${pendingCount} 项待完成` : '✅ 全部完成'} · 还有 ${daysLeft} 天`}
      </div>
    </div>
  );
}
