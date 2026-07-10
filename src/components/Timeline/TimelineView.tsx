import { useState } from 'react';
import { useProjects } from '../../hooks/useProjects';
import { useTimeline } from '../../hooks/useTimeline';
import { TimelineCard } from './TimelineCard';
import { IconClock, IconCheck } from '../Common/Icons';
import styles from './TimelineView.module.css';

type FilterOption = 'all' | 'active' | 'waiting';

export function TimelineView() {
  const { state } = useProjects();
  const [filter, setFilter] = useState<FilterOption>('all');

  const allEntries = useTimeline(state.projects);
  const entries = allEntries.filter(e => {
    if (filter === 'all') return true;
    if (filter === 'active') return e.project.status === 'active';
    if (filter === 'waiting') return e.project.status === 'waiting';
    return true;
  });

  const completedProjects = state.projects.filter(p => p.status === 'completed');

  const handleFilterChange = (f: FilterOption) => {
    setFilter(f);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}><IconClock size={18} /> 项目列表</h2>
        <div className={styles.filter}>
          {(['all', 'active', 'waiting'] as FilterOption[]).map(f => (
            <button
              key={f}
              className={`${styles.filterBtn} ${filter === f ? styles.filterBtnActive : ''}`}
              onClick={() => handleFilterChange(f)}
            >
              {f === 'all' ? '全部' : f === 'active' ? '进行中' : '等待中'}
            </button>
          ))}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className={styles.empty}>
          <p>暂无项目</p>
          <p style={{ fontSize: 13, marginTop: 8 }}>点击左侧「＋新建项目」开始</p>
        </div>
      ) : (
        entries.map(entry => (
          <TimelineCard key={entry.project.id} entry={entry} />
        ))
      )}

      {completedProjects.length > 0 && (
        <div className={styles.completedSection}>
          <div className={styles.completedHeader}>
            <IconCheck size={13} /> 已完结项目 ({completedProjects.length})
          </div>
          {completedProjects.map(p => (
            <TimelineCard
              key={p.id}
              entry={{
                project: p,
                pendingGroups: [],
                doneGroups: [],
                keyTasks: [],
                pendingCount: 0,
                trafficLight: 'green',
                daysLeft: 0,
                isOverdue: false,
                effectiveDeadline: p.deadline,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
