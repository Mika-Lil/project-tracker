import { useProjects } from '../../hooks/useProjects';
import type { ProjectStatus } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import styles from './AllProjectsView.module.css';

const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: '进行中', waiting: '等待中', completed: '已完结', stalled: '已搁置',
};

const STATUS_CLASSES: Record<ProjectStatus, string> = {
  active: styles.statusActive, waiting: styles.statusWaiting,
  completed: styles.statusCompleted, stalled: styles.statusStalled,
};

export function AllProjectsView() {
  const { state, selectProject } = useProjects();

  const sorted = [...state.projects].sort((a, b) => {
    if (a.status !== b.status) {
      const order: ProjectStatus[] = ['active', 'waiting', 'stalled', 'completed'];
      return order.indexOf(a.status) - order.indexOf(b.status);
    }
    return a.priority - b.priority;
  });

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>📁 全部项目</h2>
      {sorted.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: 40 }}>暂无项目</p>
      ) : (
        sorted.map(p => (
          <div key={p.id} className={styles.card} onClick={() => selectProject(p.id)}>
            <span className={styles.name}>{p.name}</span>
            <div className={styles.meta}>
              <span>{p.deadline ? `📅 ${formatDate(p.deadline)}` : '无截止日期'}</span>
              <span className={`${styles.statusBadge} ${STATUS_CLASSES[p.status]}`}>
                {STATUS_LABELS[p.status]}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
