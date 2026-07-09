import { Project } from '../../types';

interface Props {
  project: Project;
}

export function ProjectDetail({ project }: Props) {
  return <div>Project Detail: {project.name}</div>;
}
