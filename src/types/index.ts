// src/types/index.ts

export type ProjectStatus = 'active' | 'waiting' | 'completed' | 'stalled';

export type TaskStatus = 'pending' | 'done';

export type TrafficLight = 'red' | 'yellow' | 'green' | 'gray';


export interface SubTask {
  id: string;
  content: string;
  status: TaskStatus;
  createdAt: string;
  completedAt: string | null;
}

export interface Task {
  id: string;
  content: string;
  status: TaskStatus;
  isKeyTask: boolean;
  deadline: string | null;        // ISO date string
  createdAt: string;              // ISO datetime
  completedAt: string | null;      // ISO datetime
  subTasks: SubTask[];
}

export interface SubProject {
  id: string;
  name: string;
  deadline: string | null;
  createdAt: string;               // ISO datetime，子项目创建日期=时间线起点
  status: TaskStatus;
  completedAt: string | null;
  tasks: Task[];
}

export interface Project {
  id: string;
  name: string;
  priority: number;
  color: string | null;
  deadline: string | null;         // ISO date string, null = 无截止日期（仅客户名）
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  subProjects: SubProject[];
}

export interface AppState {
  projects: Project[];
  selectedProjectId: string | null;
  searchQuery: string;
}

export type AppAction =
  | { type: 'SET_PROJECTS'; payload: Project[] }
  | { type: 'ADD_PROJECT'; payload: Project }
  | { type: 'UPDATE_PROJECT'; payload: { id: string; changes: Partial<Project> } }
  | { type: 'DELETE_PROJECT'; payload: string }
  | { type: 'ADD_SUBPROJECT'; payload: { projectId: string; subProject: SubProject } }
  | { type: 'UPDATE_SUBPROJECT'; payload: { projectId: string; subProjectId: string; changes: Partial<SubProject> } }
  | { type: 'DELETE_SUBPROJECT'; payload: { projectId: string; subProjectId: string } }
  | { type: 'ADD_TASK'; payload: { projectId: string; subProjectId: string; task: Task } }
  | { type: 'UPDATE_TASK'; payload: { projectId: string; subProjectId: string; taskId: string; changes: Partial<Task> } }
  | { type: 'DELETE_TASK'; payload: { projectId: string; subProjectId: string; taskId: string } }
  | { type: 'ADD_SUBTASK'; payload: { projectId: string; subProjectId: string; taskId: string; subTask: SubTask } }
  | { type: 'UPDATE_SUBTASK'; payload: { projectId: string; subProjectId: string; taskId: string; subTaskId: string; changes: Partial<SubTask> } }
  | { type: 'DELETE_SUBTASK'; payload: { projectId: string; subProjectId: string; taskId: string; subTaskId: string } }
  | { type: 'SELECT_PROJECT'; payload: string | null }
  | { type: 'SET_SEARCH_QUERY'; payload: string };
