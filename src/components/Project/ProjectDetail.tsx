import { useState } from 'react';
import { useProjects } from '../../hooks/useProjects';
import type { Project, ProjectStatus } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import { SubProjectPanel } from './SubProjectPanel';
import styles from './ProjectDetail.module.css';

interface Props {
  project: Project;
}

const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: '进行中',
  waiting: '等待中',
  completed: '已完结',
  stalled: '已搁置',
};

export function ProjectDetail({ project }: Props) {
  const { selectProject, updateProject, deleteProject, addSubProject } = useProjects();
  const [newSpName, setNewSpName] = useState('');

  const handleAddSubProject = () => {
    if (!newSpName.trim()) return;
    addSubProject(project.id, newSpName.trim(), null);
    setNewSpName('');
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as ProjectStatus;
    const changes: Partial<Project> = { status: newStatus };
    if (newStatus === 'completed') {
      changes.completedAt = new Date().toISOString();
    } else {
      changes.completedAt = null;
    }
    updateProject(project.id, changes);
  };

  const handleDelete = () => {
    if (confirm(`确认删除项目「${project.name}」及其所有子项目和任务？此操作不可撤销。`)) {
      deleteProject(project.id);
    }
  };

  return (
    <div className={styles.container}>
      <button className={styles.backBtn} onClick={() => selectProject(null)}>
        ← 返回
      </button>

      <div className={styles.header}>
        <h2 className={styles.title}>{project.name}</h2>
        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={() => {
            const newName = prompt('修改项目名:', project.name);
            if (newName && newName.trim()) {
              updateProject(project.id, { name: newName.trim() });
            }
          }}>✏️ 编辑</button>
          <button className={`${styles.actionBtn} ${styles.actionBtnDanger}`} onClick={handleDelete}>
            🗑 删除
          </button>
        </div>
      </div>

      <div className={styles.meta}>
        <span>📅 截止：{formatDate(project.deadline)}</span>
        <span>
          状态：
          <select value={project.status} onChange={handleStatusChange}
            style={{ marginLeft: 4, padding: '2px 6px', borderRadius: 4, border: '1px solid var(--color-border)' }}>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </span>
        {project.completedAt && (
          <span>✅ 完成于 {formatDate(project.completedAt)}</span>
        )}
      </div>

      {project.subProjects.length === 0 ? (
        <div className={styles.emptySub}>
          <p>暂无子项目</p>
          <p style={{ fontSize: 12, marginTop: 4 }}>添加子项目来组织不同工作模块（如"打样""大货生产"等）</p>
        </div>
      ) : (
        project.subProjects.map(sp => (
          <SubProjectPanel key={sp.id} subProject={sp} projectId={project.id} />
        ))
      )}

      <div className={styles.addSection}>
        <input
          type="text"
          placeholder="输入子项目名称（如：打样、大货生产）"
          value={newSpName}
          onChange={e => setNewSpName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleAddSubProject(); }}
          style={{ flex: 1, padding: '7px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', fontSize: 13 }}
        />
        <button
          onClick={handleAddSubProject}
          style={{ padding: '7px 16px', border: 'none', borderRadius: 'var(--radius)', background: 'var(--color-text)', color: '#fff', fontSize: 13 }}
        >
          ＋ 添加子项目
        </button>
      </div>
    </div>
  );
}
