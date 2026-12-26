import type { Project } from "../types";
import { useAsync } from "../../../shared/hooks/useAsync";
import { projectRepository } from "../repositories";

export type UseProjectsResult =
  | { status: "loading" }
  | { status: "success"; data: readonly Project[] }
  | { status: "error"; error: Error };

const getAllProjects = () => projectRepository.getAll();

export function useProjects(): UseProjectsResult {
  return useAsync(getAllProjects);
}
