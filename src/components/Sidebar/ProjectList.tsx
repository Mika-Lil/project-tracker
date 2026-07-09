import { useState } from 'react';
import { useProjects } from '../../hooks/useProjects';
import type { ProjectStatus } from '../../types';
import styles from './ProjectList.module.css';

const GROUPS: { key: ProjectStatus; label: string; collapsible: boolean }[] = [
  { key: 'active', label: '进行中', collapsible: false },
  { key: 'waiting', label: '等待中', collapsible: false },
  { key: 'completed', label: '已完结', collapsible: true },
  { key: 'stalled', label: '已搁置', collapsible: true },
];

export function ProjectList() {
  const { groupedProjects, state, selectProject, updateProject, deleteProject, addSubProject } = useProjects();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({ completed: true, stalled: true });
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
  const [dragOverGroup, setDragOverGroup] = useState<ProjectStatus | null>(null);
  const [addingSubTo, setAddingSubTo] = useState<string | null>(null);
  const [newSubName, setNewSubName] = useState('');
  const [newSubDeadline, setNewSubDeadline] = useState('');

  const toggleExpand = (projectId: string) => {
    setExpandedProjects(prev => ({ ...prev, [projectId]: !prev[projectId] }));
  };

  const handleAddSubProject = (projectId: string) => {
    if (!newSubName.trim()) return;
    addSubProject(projectId, newSubName.trim(), newSubDeadline || null);
    setNewSubName('');
    setNewSubDeadline('');
    setAddingSubTo(null);
  };

  const handleDeleteProject = (e: React.MouseEvent, projectId: string, projectName: string) => {
    e.stopPropagation();
    if (confirm(`确认删除项目「${projectName}」及其所有子项目和任务？此操作不可撤销。`)) {
      deleteProject(projectId);
    }
  };

  // --- drag handlers (unchanged logic) ---
  const handleDragStart = (e: React.DragEvent, projectId: string, status: ProjectStatus) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ projectId, status }));
    e.dataTransfer.effectAllowed = 'move';
    (e.currentTarget as HTMLElement).style.opacity = '0.5';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    (e.currentTarget as HTMLElement).style.opacity = '1';
    setDragOverGroup(null);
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
      if (data.status !== targetStatus) return;
      const sameGroup = state.projects.filter(p => p.status === targetStatus).sort((a, b) => a.priority - b.priority);
      const dragged = sameGroup.find(p => p.id === data.projectId);
      if (!dragged) return;
      const remaining = sameGroup.filter(p => p.id !== data.projectId);
      remaining.push(dragged);
      remaining.forEach((p, i) => { if (p.priority !== i) updateProject(p.id, { priority: i }); });
    } catch { /* ignore */ }
  };

  const handleDropOnItem = (e: React.DragEvent, targetId: string, targetStatus: ProjectStatus) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverGroup(null);
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (data.status !== targetStatus) return;
      const sameGroup = state.projects.filter(p => p.status === targetStatus).sort((a, b) => a.priority - b.priority);
      const dragged = sameGroup.find(p => p.id === data.projectId);
      if (!dragged || dragged.id === targetId) return;
      const remaining = sameGroup.filter(p => p.id !== data.projectId);
      const targetIndex = remaining.findIndex(p => p.id === targetId);
      if (targetIndex === -1) return;
      remaining.splice(targetIndex, 0, dragged);
      remaining.forEach((p, i) => { if (p.priority !== i) updateProject(p.id, { priority: i }); });
    } catch { /* ignore */ }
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
            >
              {group.label} ({items.length})
              {group.collapsible && items.length > 0 && (
                <button onClick={() => setCollapsed(prev => ({ ...prev, [group.key]: !prev[group.key] }))}>
                  {collapsed[group.key] ? '展开' : '折叠'}
                </button>
              )}
            </div>

            {!collapsed[group.key] && items.map((project) => {
              const isExpanded = expandedProjects[project.id] || false;
              const isSelected = state.selectedProjectId === project.id;

              return (
                <div key={project.id}>
                  {/* 项目行 */}
                  <div
                    className={`${styles.item} ${isSelected ? styles.itemActive : ''}`}
                    draggable
                    onDragStart={(e) => handleDragStart(e, project.id, group.key)}
                    onDragEnd={handleDragEnd}
                    onDragOver={handleDragOverItem}
                    onDrop={(e) => handleDropOnItem(e, project.id, group.key)}
                  >
                    {/* 展开/折叠子项目 */}
                    <span
                      className={styles.expandToggle}
                      onClick={e => { e.stopPropagation(); toggleExpand(project.id); }}
                      style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s', fontSize: 10, cursor: 'pointer', flexShrink: 0 }}
                    >
                      ▶
                    </span>
                    <span className={styles.dragHandle} onClick={e => e.stopPropagation()}>≡</span>
                    {project.color && <span className={styles.colorDot} style={{ background: project.color }} />}
                    <span className={styles.projectName} onClick={() => selectProject(project.id)}>{project.name}</span>
                    {/* 添加子项目 */}
                    <button
                      className={styles.iconBtn}
                      onClick={e => {
                        e.stopPropagation();
                        setAddingSubTo(addingSubTo === project.id ? null : project.id);
                        setNewSubName('');
                      }}
                      title="添加子项目"
                    >
                      +
                    </button>
                    {/* 删除项目 */}
                    <button
                      className={styles.iconBtnDanger}
                      onClick={e => handleDeleteProject(e, project.id, project.name)}
                      title="删除项目"
                    >
                      ×
                    </button>
                  </div>

                  {/* 子项目列表 */}
                  {isExpanded && (
                    <div className={styles.subProjectList}>
                      {project.subProjects.map(sp => (
                        <div
                          key={sp.id}
                          className={styles.subProjectItem}
                          onClick={() => selectProject(project.id)}
                        >
                          <span className={`${styles.subStatus} ${sp.status === 'done' ? styles.subStatusDone : styles.subStatusPending}`}>
                            {sp.status === 'done' ? '✓' : '○'}
                          </span>
                          <span className={styles.subProjectName}>{sp.name}</span>
                          <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
                            {sp.tasks.filter(t => t.status === 'pending').length} 待完成
                          </span>
                        </div>
                      ))}
                      {project.subProjects.length === 0 && (
                        <div className={styles.subProjectItem} style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                          暂无子项目
                        </div>
                      )}
                      {/* 内联添加子项目输入框 */}
                      {addingSubTo === project.id && (
                        <div className={styles.inlineAdd} onClick={e => e.stopPropagation()}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
                            <input
                              className={styles.inlineInput}
                              type="text"
                              placeholder="子项目名称…"
                              value={newSubName}
                              onChange={e => setNewSubName(e.target.value)}
                              onKeyDown={e => {
                                if (e.key === 'Escape') setAddingSubTo(null);
                              }}
                              autoFocus
                            />
                            <input
                              className={styles.inlineInput}
                              type="date"
                              value={newSubDeadline}
                              onChange={e => setNewSubDeadline(e.target.value)}
                              style={{ fontSize: 11 }}
                            />
                          </div>
                          <button className={styles.inlineBtn} onClick={() => handleAddSubProject(project.id)}>✓</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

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
