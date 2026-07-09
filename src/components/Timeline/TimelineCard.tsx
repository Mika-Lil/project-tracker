import { useProjects } from '../../hooks/useProjects';
import { formatDate } from '../../utils/dateUtils';
import type { TimelineEntry } from '../../hooks/useTimeline';
import styles from './TimelineCard.module.css';

interface Props {
  entry: TimelineEntry;
}

export function TimelineCard({ entry }: Props) {
  const { selectProject } = useProjects();
  const { project, allTasks, keyTasks, trafficLight, daysLeft, isOverdue, pendingCount } = entry;

  const borderClass = {
    red: styles.cardRed,
    yellow: styles.cardYellow,
    green: styles.cardGreen,
    gray: styles.cardGray,
  }[trafficLight];

  // 待完成的任务排前面，已完成排后面
  const pendingTasks = allTasks.filter(t => t.task.status === 'pending');
  const doneTasks = allTasks.filter(t => t.task.status === 'done');
  const keyTaskIds = new Set(keyTasks.map(k => k.task.id));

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
          📅 {formatDate(project.deadline)}
        </span>
      </div>

      {/* 待完成任务 */}
      {pendingTasks.length > 0 && (
        <div className={styles.keyTasks}>
          {pendingTasks.map(t => (
            <span
              key={t.task.id}
              className={styles.taskBadgePendingFull}
            >
              {keyTaskIds.has(t.task.id) ? '⭐' : '○'} {t.task.content.slice(0, 24)}{t.task.content.length > 24 ? '…' : ''}
            </span>
          ))}
        </div>
      )}

      {/* 已完成任务（折叠显示） */}
      {doneTasks.length > 0 && (
        <div className={styles.keyTasks}>
          {doneTasks.slice(0, 3).map(t => (
            <span
              key={t.task.id}
              className={styles.taskBadgeDoneFull}
            >
              ✅ {t.task.content.slice(0, 24)}{t.task.content.length > 24 ? '…' : ''}
            </span>
          ))}
          {doneTasks.length > 3 && (
            <span className={styles.taskBadgeDoneFull}>+{doneTasks.length - 3} 项已完成</span>
          )}
        </div>
      )}

      {/* 全部完成 */}
      {allTasks.length === 0 && (
        <div className={styles.keyTasks}>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>暂无任务，点击添加</span>
        </div>
      )}

      {/* 底部状态栏 */}
      <div className={`${styles.daysLeft} ${isOverdue || (daysLeft <= 3 && daysLeft >= 0) ? styles.daysLeftWarning : ''}`}>
        {isOverdue
          ? `🔴 已逾期 ${Math.abs(daysLeft)} 天 · ${pendingCount} 项待完成`
          : trafficLight === 'green' && keyTasks.length > 0
            ? `🟢 重点全部完成 · ${pendingCount} 项待完成`
            : trafficLight === 'gray' && keyTasks.length === 0 && pendingCount > 0
              ? `⚪ 未设重点 · ${pendingCount} 项待完成 · 还有 ${daysLeft} 天`
              : `${pendingCount > 0 ? `📌 ${pendingCount} 项待完成` : '✅ 全部完成'} · 还有 ${daysLeft} 天`}
      </div>
    </div>
  );
}
