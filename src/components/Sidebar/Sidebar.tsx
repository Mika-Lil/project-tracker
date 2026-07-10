import { useState, useRef } from 'react';
import { useProjects } from '../../hooks/useProjects';
import { ProjectList } from './ProjectList';
import { Modal } from '../Common/Modal';
import { IconClipboard, IconPlus, IconDownload, IconUpload } from '../Common/Icons';
import { exportAsJSON, importFromJSON } from '../../utils/exportUtils';
import { useAuth } from '../../context/AuthContext';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const { state, addProject, setSearchQuery, importProjects } = useProjects();
  const { signOut } = useAuth();
  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreate = () => {
    if (!newName.trim()) return;
    addProject(newName.trim(), null);
    setNewName('');
    setShowNewModal(false);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await importFromJSON(file);
      if (state.projects.length > 0) {
        const confirmed = confirm(
          `当前已有 ${state.projects.length} 个项目。\n\n` +
          `「确定」用导入数据替换\n「取消」将导入数据追加到现有项目后面`
        );
        if (confirmed) {
          importProjects(data);
        } else {
          importProjects([...state.projects, ...data]);
        }
      } else {
        importProjects(data);
      }
      setImportStatus(`已导入 ${data.length} 个项目`);
      setTimeout(() => setImportStatus(null), 3000);
    } catch (err) {
      alert(err instanceof Error ? err.message : '导入失败');
      setImportStatus(null);
    }
    // Reset input so the same file can be re-imported
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <h1 className={styles.title}><IconClipboard size={16} /> 项目进度跟进</h1>
        <button className={styles.addBtn} onClick={() => setShowNewModal(true)}>
          <IconPlus size={14} /> 新建项目
        </button>
      </div>

      <input
        className={styles.searchInput}
        type="text"
        placeholder="搜索项目…"
        value={state.searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
      />

      <div className={styles.sectionLabel}>项目列表</div>

      <ProjectList />

      <div className={styles.footer}>
        <button className={styles.exportBtn} onClick={() => exportAsJSON(state.projects)}>
          <IconDownload size={14} /> 导出数据
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          style={{ display: 'none' }}
        />
        <button className={styles.exportBtn} onClick={() => fileInputRef.current?.click()}>
          <IconUpload size={14} /> 导入数据
        </button>
        {importStatus && (
          <div style={{ fontSize: 11, color: 'var(--color-green)', textAlign: 'center', marginTop: 6 }}>
            {importStatus}
          </div>
        )}
        <button className={styles.exportBtn} onClick={() => signOut()} style={{ marginTop: 6 }}>
          退出登录
        </button>
      </div>

      {showNewModal && (
        <Modal title="新建项目" onClose={() => setShowNewModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 300 }}>
            <label>
              <div style={{ fontSize: 13, marginBottom: 4 }}>客户名称</div>
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="例：Robert"
                style={{ width: '100%', padding: '6px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)' }}
                autoFocus
              />
            </label>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>创建后可添加子项目，子项目可设置截止日期。</p>
            <button
              onClick={handleCreate}
              disabled={!newName.trim()}
              style={{
                marginTop: 4, padding: '8px 0', border: 'none', borderRadius: 'var(--radius)',
                background: !newName.trim() ? '#cbd5e0' : 'var(--color-text)',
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
