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
  const { groupedProjects, state, selectProject, updateProject } = useProjects();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({ completed: true, stalled: true });
  const [dragOverGroup, setDragOverGroup] = useState<ProjectStatus | null>(null);

  const handleDragStart = (e: React.DragEvent, projectId: string, status: ProjectStatus) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ projectId, status }));
    e.dataTransfer.effectAllowed = 'move';
    (e.currentTarget as HTMLElement).style.opacity = '0.5';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    (e.currentTarget as HTMLElement).style.opacity = '1';
    setDragOverGroup(null);
    // Remove visual indicator from all items
    document.querySelectorAll(`.${styles.item}`).forEach(el => {
      (el as HTMLElement).style.borderTop = '';
    });
  };

  const handleDragOver = (e: React.DragEvent, status: ProjectStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverGroup(status);
  };

  const handleDragOverItem = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDropOnGroup = (e: React.DragEvent, targetStatus: ProjectStatus) => {
    e.preventDefault();
    setDragOverGroup(null);

    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      const draggedId = data.projectId as string;
      const sourceStatus = data.status as ProjectStatus;

      // Only allow same-group drops
      if (sourceStatus !== targetStatus) return;

      const sameGroup = state.projects
        .filter(p => p.status === targetStatus)
        .sort((a, b) => a.priority - b.priority);

      // Move dragged item to end of group
      const dragged = sameGroup.find(p => p.id === draggedId);
      if (!dragged) return;

      const remaining = sameGroup.filter(p => p.id !== draggedId);
      remaining.push(dragged); // drop at end of group

      remaining.forEach((p, i) => {
        if (p.priority !== i) {
          updateProject(p.id, { priority: i });
        }
      });
    } catch {
      // Ignore invalid drag data
    }
  };

  const handleDropOnItem = (e: React.DragEvent, targetId: string, targetStatus: ProjectStatus) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverGroup(null);

    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      const draggedId = data.projectId as string;
      const sourceStatus = data.status as ProjectStatus;

      // Only allow same-group drops
      if (sourceStatus !== targetStatus) return;

      const sameGroup = state.projects
        .filter(p => p.status === targetStatus)
        .sort((a, b) => a.priority - b.priority);

      const dragged = sameGroup.find(p => p.id === draggedId);
      if (!dragged || dragged.id === targetId) return;

      const remaining = sameGroup.filter(p => p.id !== draggedId);
      const targetIndex = remaining.findIndex(p => p.id === targetId);
      if (targetIndex === -1) return;

      remaining.splice(targetIndex, 0, dragged);

      remaining.forEach((p, i) => {
        if (p.priority !== i) {
          updateProject(p.id, { priority: i });
        }
      });
    } catch {
      // Ignore invalid drag data
    }
  };

  return (
    <div>
      {GROUPS.map(group => {
        const items = groupedProjects[group.key];
        if (items.length === 0 && group.collapsible) return null;

        return (
          <div key={group.key} className={styles.group}>
            <div
              className={styles.groupLabel}
              onDragOver={(e) => handleDragOver(e, group.key)}
              onDrop={(e) => handleDropOnGroup(e, group.key)}
              style={dragOverGroup === group.key ? { background: 'rgba(0,0,0,0.03)', borderRadius: 'var(--radius)' } : undefined}
            >
              {group.label} ({items.length})
              {group.collapsible && items.length > 0 && (
                <button onClick={() => setCollapsed(prev => ({ ...prev, [group.key]: !prev[group.key] }))}>
                  {collapsed[group.key] ? '展开' : '折叠'}
                </button>
              )}
            </div>

            {!collapsed[group.key] && items.map((project, index) => (
              <div
                key={project.id}
                className={`${styles.item} ${state.selectedProjectId === project.id ? styles.itemActive : ''}`}
                onClick={() => selectProject(project.id)}
                draggable
                onDragStart={(e) => handleDragStart(e, project.id, group.key)}
                onDragEnd={handleDragEnd}
                onDragOver={handleDragOverItem}
                onDrop={(e) => handleDropOnItem(e, project.id, group.key)}
                style={dragOverGroup === group.key ? { transition: 'border-top 0.15s' } : undefined}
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
