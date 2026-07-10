import { useProjects } from '../../hooks/useProjects';
import { useMemo } from 'react';
import { formatDate } from '../../utils/dateUtils';
import type { TimelineEntry } from '../../hooks/useTimeline';
import { IconCalendar, IconStar, IconCheck } from '../Common/Icons';
import { StatusDot } from '../Common/Icons';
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
          <IconCalendar size={12} /> {effectiveDeadline ? formatDate(effectiveDeadline) : '无截止日期'}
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
                  <span className={styles.groupDeadline}><IconCalendar size={10} /> {formatDate(spDeadlines[group.subProjectId]!)}</span>
                )}
              </div>
              <div className={styles.keyTasks}>
                {group.tasks.map(t => (
                  <span key={t.task.id} className={styles.taskBadgePendingFull}>
                    {keyTaskIds.has(t.task.id) ? <IconStar size={10} /> : <span style={{display:'inline-block',width:5,height:5,borderRadius:'50%',border:'1px solid currentColor',opacity:0.5}} />} {t.task.content.slice(0, 20)}{t.task.content.length > 20 ? '…' : ''}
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
                    <IconCheck size={10} /> {t.task.content.slice(0, 20)}{t.task.content.length > 20 ? '…' : ''}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </details>
      )}

      {/* 底部状态栏 */}
      <div className={`${styles.daysLeft} ${isOverdue || (daysLeft <= 3 && daysLeft >= 0) ? styles.daysLeftWarning : ''}`}>
        {isOverdue ? (
          <><StatusDot color="var(--color-red)" size={7} /> 已逾期 {Math.abs(daysLeft)} 天 · {pendingCount} 项待完成</>
        ) : !effectiveDeadline ? (
          <><StatusDot color="var(--color-gray)" size={7} /> 未设截止日期 · {pendingCount} 项待完成</>
        ) : trafficLight === 'green' && keyTasks.length > 0 ? (
          <><StatusDot color="var(--color-green)" size={7} /> 重点全部完成 · {pendingCount} 项待完成</>
        ) : trafficLight === 'gray' && keyTasks.length === 0 && pendingCount > 0 ? (
          <><StatusDot color="var(--color-gray)" size={7} /> 未设重点 · {pendingCount} 项待完成 · 还有 {daysLeft} 天</>
        ) : (
          <>{pendingCount > 0 ? <>{pendingCount} 项待完成</> : <><IconCheck size={11} /> 全部完成</>} · 还有 {daysLeft} 天</>
        )}
      </div>
    </div>
  );
}
