import { useState } from 'react';
import { useProjects } from '../../hooks/useProjects';
import { ProjectStatus } from '../../types';
import styles from './ProjectList.module.css';

const GROUPS: { key: ProjectStatus; label: string; collapsible: boolean }[] = [
  { key: 'active', label: '进行中', collapsible: false },
  { key: 'waiting', label: '等待中', collapsible: false },
  { key: 'completed', label: '已完结', collapsible: true },
  { key: 'stalled', label: '已搁置', collapsible: true },
];

export function ProjectList() {
  const { groupedProjects, state, selectProject } = useProjects();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({ completed: true, stalled: true });

  return (
    <div>
      {GROUPS.map(group => {
        const items = groupedProjects[group.key];
        if (items.length === 0 && group.collapsible) return null;

        return (
          <div key={group.key} className={styles.group}>
            <div className={styles.groupLabel}>
              {group.label} ({items.length})
              {group.collapsible && items.length > 0 && (
                <button onClick={() => setCollapsed(prev => ({ ...prev, [group.key]: !prev[group.key] }))}>
                  {collapsed[group.key] ? '展开' : '折叠'}
                </button>
              )}
            </div>

            {!collapsed[group.key] && items.map(project => (
              <div
                key={project.id}
                className={`${styles.item} ${state.selectedProjectId === project.id ? styles.itemActive : ''}`}
                onClick={() => selectProject(project.id)}
              >
                <span className={styles.dragHandle} onClick={e => e.stopPropagation()}>≡</span>
                {project.color && <span className={styles.colorDot} style={{ background: project.color }} />}
                <span className={styles.projectName}>{project.name}</span>
              </div>
            ))}

            {collapsed[group.key] && group.collapsible && items.length > 0 && (
              <div className={styles.item} style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>
                {items.length} 个项目已折叠
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
