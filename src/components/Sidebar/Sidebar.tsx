import { useState } from 'react';
import { useProjects } from '../../hooks/useProjects';
import { ProjectList } from './ProjectList';
import { Modal } from '../Common/Modal';
import { exportAsJSON } from '../../utils/exportUtils';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const { state, addProject, setView, setSearchQuery } = useProjects();
  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDeadline, setNewDeadline] = useState('');

  const handleCreate = () => {
    if (!newName.trim() || !newDeadline) return;
    addProject(newName.trim(), newDeadline, null);
    setNewName('');
    setNewDeadline('');
    setShowNewModal(false);
  };

  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <h1 className={styles.title}>📋 项目进度跟进</h1>
        <button className={styles.addBtn} onClick={() => setShowNewModal(true)}>
          ＋ 新建项目
        </button>
      </div>

      <input
        className={styles.searchInput}
        type="text"
        placeholder="🔍 搜索项目..."
        value={state.searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
      />

      <div className={styles.viewTabs}>
        <button
          className={`${styles.tab} ${state.currentView === 'timeline' ? styles.tabActive : ''}`}
          onClick={() => setView('timeline')}
        >
          时间线
        </button>
        <button
          className={`${styles.tab} ${state.currentView === 'all-projects' ? styles.tabActive : ''}`}
          onClick={() => setView('all-projects')}
        >
          全部项目
        </button>
      </div>

      <ProjectList />

      <div className={styles.footer}>
        <button className={styles.exportBtn} onClick={() => exportAsJSON(state.projects)}>
          📥 导出数据
        </button>
      </div>

      {showNewModal && (
        <Modal title="新建项目" onClose={() => setShowNewModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 300 }}>
            <label>
              <div style={{ fontSize: 13, marginBottom: 4 }}>项目名称</div>
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="例：Robert 包袋订单"
                style={{ width: '100%', padding: '6px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)' }}
                autoFocus
              />
            </label>
            <label>
              <div style={{ fontSize: 13, marginBottom: 4 }}>截止日期</div>
              <input
                type="date"
                value={newDeadline}
                onChange={e => setNewDeadline(e.target.value)}
                style={{ width: '100%', padding: '6px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)' }}
              />
            </label>
            <button
              onClick={handleCreate}
              disabled={!newName.trim() || !newDeadline}
              style={{
                marginTop: 8, padding: '8px 0', border: 'none', borderRadius: 'var(--radius)',
                background: (!newName.trim() || !newDeadline) ? '#cbd5e0' : 'var(--color-text)',
                color: '#fff', fontWeight: 500
              }}
            >
              创建项目
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
