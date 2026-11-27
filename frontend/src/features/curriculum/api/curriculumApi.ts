import { apiClient } from '@/config/axios';
import type { ApiResponse, JlptLevelCode, LearningPathResponse } from '@/shared/types/api';

export async function fetchLearningPath(levelCode: JlptLevelCode): Promise<LearningPathResponse> {
  const { data } = await apiClient.get<ApiResponse<LearningPathResponse>>(
    `/jlpt-levels/${levelCode}/path`,
  );
  return data.data;
}
