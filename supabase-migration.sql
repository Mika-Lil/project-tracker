-- ============================================
-- 项目进度工具 v3.0 — 数据库建表脚本
-- 在 Supabase SQL Editor 中执行
-- ============================================

-- 1. 项目表
CREATE TABLE projects (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  name text NOT NULL,
  priority integer DEFAULT 0,
  color text,
  deadline timestamptz,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- 2. 子项目表
CREATE TABLE sub_projects (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id uuid REFERENCES projects ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  name text NOT NULL,
  deadline timestamptz,
  created_at timestamptz DEFAULT now(),
  status text DEFAULT 'pending',
  completed_at timestamptz
);

-- 3. 任务表
CREATE TABLE tasks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  sub_project_id uuid REFERENCES sub_projects ON DELETE CASCADE NOT NULL,
  project_id uuid REFERENCES projects ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  content text NOT NULL,
  status text DEFAULT 'pending',
  is_key_task boolean DEFAULT false,
  deadline timestamptz,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- ============================================
-- Row Level Security (RLS)
-- ============================================

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE sub_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- 每个用户只能读写自己的数据
CREATE POLICY "Users can read own projects" ON projects
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own projects" ON projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own projects" ON projects
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own projects" ON projects
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can read own sub_projects" ON sub_projects
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sub_projects" ON sub_projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own sub_projects" ON sub_projects
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own sub_projects" ON sub_projects
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can read own tasks" ON tasks
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own tasks" ON tasks
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own tasks" ON tasks
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own tasks" ON tasks
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================
-- 索引
-- ============================================
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_sub_projects_project_id ON sub_projects(project_id);
CREATE INDEX idx_sub_projects_user_id ON sub_projects(user_id);
CREATE INDEX idx_tasks_sub_project_id ON tasks(sub_project_id);
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
