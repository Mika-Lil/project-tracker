import { useProjects } from '../../hooks/useProjects';
import type { Project, ProjectStatus } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import { SubProjectPanel } from './SubProjectPanel';
import { TimelineBar } from '../Timeline/TimelineBar';
import { IconArrowLeft, IconEdit, IconTrash, IconCalendar, IconBarChart, IconClipboard, IconCheck } from '../Common/Icons';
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
  const { selectProject, updateProject, deleteProject } = useProjects();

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
        <IconArrowLeft size={14} /> 返回
      </button>

      <div className={styles.header}>
        <h2 className={styles.title}>{project.name}</h2>
        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={() => {
            const newName = prompt('修改项目名:', project.name);
            if (newName && newName.trim()) {
              updateProject(project.id, { name: newName.trim() });
            }
          }}><IconEdit size={13} /> 编辑</button>
          <button className={`${styles.actionBtn} ${styles.actionBtnDanger}`} onClick={handleDelete}>
            <IconTrash size={13} /> 删除
          </button>
        </div>
      </div>

      <div className={styles.meta}>
        <span><IconCalendar size={13} /> {project.deadline ? `截止：${formatDate(project.deadline)}` : '无截止日期'}</span>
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
          <span><IconCheck size={13} /> 完成于 {formatDate(project.completedAt)}</span>
        )}
      </div>

      {project.subProjects.length === 0 ? (
        <div className={styles.emptySub}>
          <p>暂无子项目</p>
          <p style={{ fontSize: 12, marginTop: 4 }}>在左侧边栏中展开项目，点击 + 添加子项目</p>
        </div>
      ) : (
        <>
          {/* 时间线总览 */}
          <div className={styles.timelineSection}>
            <div className={styles.timelineSectionTitle}><IconBarChart size={14} /> 时间线总览</div>
            {project.subProjects.map(sp => (
              <TimelineBar key={sp.id} subProject={sp} />
            ))}
          </div>

          {/* 任务详情 */}
          <div className={styles.taskSectionTitle}><IconClipboard size={14} /> 任务详情</div>
          {project.subProjects.map(sp => (
            <SubProjectPanel key={sp.id} subProject={sp} projectId={project.id} />
          ))}
        </>
      )}
    </div>
  );
}
