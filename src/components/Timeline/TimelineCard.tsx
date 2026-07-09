import { useProjects } from '../../hooks/useProjects';
import { formatDate } from '../../utils/dateUtils';
import type { TimelineEntry } from '../../hooks/useTimeline';
import styles from './TimelineCard.module.css';

interface Props {
  entry: TimelineEntry;
}

export function TimelineCard({ entry }: Props) {
  const { selectProject } = useProjects();
  const { project, keyTasks, trafficLight, daysLeft, isOverdue } = entry;

  const borderClass = {
    red: styles.cardRed,
    yellow: styles.cardYellow,
    green: styles.cardGreen,
    gray: styles.cardGray,
  }[trafficLight];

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

      <div className={styles.keyTasks}>
        {keyTasks.map(kt => (
          <span
            key={kt.task.id}
            className={`${styles.taskBadge} ${kt.task.status === 'done' ? styles.taskBadgeDone : styles.taskBadgePending}`}
          >
            {kt.task.status === 'done' ? '🟢' : '🔴'} {kt.task.content.slice(0, 20)}{kt.task.content.length > 20 ? '...' : ''}
          </span>
        ))}
        {keyTasks.length === 0 && (
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>暂无重点任务</span>
        )}
      </div>

      <div className={`${styles.daysLeft} ${isOverdue || (daysLeft <= 3 && daysLeft >= 0) ? styles.daysLeftWarning : ''}`}>
        {isOverdue
          ? `🔴 已逾期 ${Math.abs(daysLeft)} 天`
          : trafficLight === 'green'
            ? `🟢 全部重点已完成`
            : `📅 还有 ${daysLeft} 天`}
      </div>
    </div>
  );
}
