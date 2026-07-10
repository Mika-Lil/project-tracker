import type { Project } from '../types';

export function exportAsJSON(projects: Project[]): void {
  const data = JSON.stringify(projects, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `project-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importFromJSON(file: File): Promise<Project[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (!Array.isArray(data)) {
          reject(new Error('文件格式不正确：需要一个项目数组'));
          return;
        }
        // Basic validation: each item must have id/name/subProjects
        for (const item of data) {
          if (!item.id || typeof item.name !== 'string' || !Array.isArray(item.subProjects)) {
            reject(new Error('文件格式不正确：项目数据缺少必要字段 (id, name, subProjects)'));
            return;
          }
        }
        resolve(data as Project[]);
      } catch {
        reject(new Error('文件解析失败：请确保选择了有效的 JSON 文件'));
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file);
  });
}
