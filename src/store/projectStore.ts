// src/store/projectStore.ts — Supabase data layer
// Replaces localStorage CRUD with Supabase queries

import { v4 as uuidv4 } from 'uuid';
import type { Project, SubProject, Task, SubTask } from '../types';
import { supabase } from '../lib/supabase';

// ── Utility (unchanged from localStorage era) ──

export function generateId(): string {
  return uuidv4();
}

export function now(): string {
  return new Date().toISOString();
}

export function today(): string {
  return new Date().toISOString().split('T')[0];
}

// ── camelCase ↔ snake_case transforms ──

type DbProject = Record<string, unknown>;
type DbSubProject = Record<string, unknown>;
type DbTask = Record<string, unknown>;

function subTaskFromDb(st: DbTask): SubTask {
  return {
    id: st.id as string,
    content: st.content as string,
    status: st.status as SubTask['status'],
    createdAt: st.created_at as string,
    completedAt: (st.completed_at as string) || null,
  };
}

function taskFromDb(t: DbTask): Task {
  const subTasks: SubTask[] = Array.isArray(t.sub_tasks) ? t.sub_tasks.map(subTaskFromDb) : [];
  return {
    id: t.id as string,
    content: t.content as string,
    status: t.status as Task['status'],
    isKeyTask: (t.is_key_task as boolean) || false,
    deadline: (t.deadline as string) || null,
    createdAt: t.created_at as string,
    completedAt: (t.completed_at as string) || null,
    subTasks,
  };
}

function taskToDb(t: Task, projectId: string, subProjectId: string, userId: string) {
  return {
    id: t.id,
    project_id: projectId,
    sub_project_id: subProjectId,
    user_id: userId,
    content: t.content,
    status: t.status,
    is_key_task: t.isKeyTask,
    deadline: t.deadline,
    created_at: t.createdAt,
    completed_at: t.completedAt,
  };
}

function subTaskToDb(st: SubTask, projectId: string, subProjectId: string, taskId: string, userId: string) {
  return {
    id: st.id,
    task_id: taskId,
    project_id: projectId,
    sub_project_id: subProjectId,
    user_id: userId,
    content: st.content,
    status: st.status,
    created_at: st.createdAt,
    completed_at: st.completedAt,
  };
}

function subProjectFromDb(sp: DbSubProject): SubProject {
  const tasks: Task[] = Array.isArray(sp.tasks) ? sp.tasks.map(taskFromDb) : [];
  return {
    id: sp.id as string,
    name: sp.name as string,
    deadline: (sp.deadline as string) || null,
    createdAt: sp.created_at as string,
    status: sp.status as SubProject['status'],
    completedAt: (sp.completed_at as string) || null,
    tasks,
  };
}

function subProjectToDb(sp: SubProject, projectId: string, userId: string) {
  return {
    id: sp.id,
    project_id: projectId,
    user_id: userId,
    name: sp.name,
    deadline: sp.deadline,
    created_at: sp.createdAt,
    status: sp.status,
    completed_at: sp.completedAt,
  };
}

function projectFromDb(p: DbProject): Project {
  const subProjects: SubProject[] = Array.isArray(p.sub_projects)
    ? p.sub_projects.map(subProjectFromDb)
    : [];
  return {
    id: p.id as string,
    name: p.name as string,
    priority: (p.priority as number) || 0,
    color: (p.color as string) || null,
    deadline: (p.deadline as string) || null,
    status: p.status as Project['status'],
    createdAt: p.created_at as string,
    updatedAt: p.updated_at as string,
    completedAt: (p.completed_at as string) || null,
    subProjects,
  };
}

function projectToDb(p: Project, userId: string) {
  return {
    id: p.id,
    user_id: userId,
    name: p.name,
    priority: p.priority,
    color: p.color,
    deadline: p.deadline,
    status: p.status,
    created_at: p.createdAt,
    updated_at: p.updatedAt,
    completed_at: p.completedAt,
  };
}

// ── Project CRUD ──

export async function loadProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('*, sub_projects(*, tasks(*, sub_tasks(*)))')
    .order('priority');

  if (error) throw error;
  if (!data) return [];
  return data.map(projectFromDb);
}

export async function insertProject(project: Project): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const row = projectToDb(project, user.id);
  const { error } = await supabase.from('projects').insert(row);
  if (error) throw error;
}

export async function updateProjectRow(project: Project): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const row = projectToDb(project, user.id);
  const { error } = await supabase
    .from('projects')
    .update(row)
    .eq('id', project.id);
  if (error) throw error;
}

export async function deleteProjectRow(id: string): Promise<void> {
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
}

// ── SubProject CRUD ──

export async function insertSubProject(projectId: string, sp: SubProject): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const row = subProjectToDb(sp, projectId, user.id);
  const { error } = await supabase.from('sub_projects').insert(row);
  if (error) throw error;
}

export async function updateSubProjectRow(projectId: string, sp: SubProject): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const row = subProjectToDb(sp, projectId, user.id);
  const { error } = await supabase
    .from('sub_projects')
    .update(row)
    .eq('id', sp.id);
  if (error) throw error;
}

export async function deleteSubProjectRow(spId: string): Promise<void> {
  const { error } = await supabase.from('sub_projects').delete().eq('id', spId);
  if (error) throw error;
}

// ── Task CRUD ──

export async function insertTask(projectId: string, subProjectId: string, task: Task): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const row = taskToDb(task, projectId, subProjectId, user.id);
  const { error } = await supabase.from('tasks').insert(row);
  if (error) throw error;
}

export async function updateTaskRow(projectId: string, subProjectId: string, task: Task): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const row = taskToDb(task, projectId, subProjectId, user.id);
  const { error } = await supabase
    .from('tasks')
    .update(row)
    .eq('id', task.id);
  if (error) throw error;
}

export async function deleteTaskRow(taskId: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', taskId);
  if (error) throw error;
}

// ── SubTask CRUD ──

export async function insertSubTask(projectId: string, subProjectId: string, taskId: string, st: SubTask): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const row = subTaskToDb(st, projectId, subProjectId, taskId, user.id);
  const { error } = await supabase.from('sub_tasks').insert(row);
  if (error) throw error;
}

export async function updateSubTaskRow(projectId: string, subProjectId: string, taskId: string, st: SubTask): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const row = subTaskToDb(st, projectId, subProjectId, taskId, user.id);
  const { error } = await supabase
    .from('sub_tasks')
    .update(row)
    .eq('id', st.id);
  if (error) throw error;
}

export async function deleteSubTaskRow(subTaskId: string): Promise<void> {
  const { error } = await supabase.from('sub_tasks').delete().eq('id', subTaskId);
  if (error) throw error;
}
