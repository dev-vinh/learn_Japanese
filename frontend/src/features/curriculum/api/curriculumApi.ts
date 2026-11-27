import { apiClient } from '@/config/axios';
import type { ApiResponse, JlptLevelCode, LearningPathResponse } from '@/shared/types/api';

const FALLBACK_PATH: LearningPathResponse = {
  level: {
    code: 'N5',
    title: 'JLPT N5 — Nhập môn',
    description: 'Chữ cái Hiragana, Katakana, giao tiếp cơ bản hàng ngày và ~800 từ vựng thiết yếu.',
    defaultFurigana: true,
    defaultRomaji: true,
  },
  allLevels: [
    { code: 'N5', title: 'JLPT N5 — Nhập môn', description: 'Nhập môn tiếng Nhật', defaultFurigana: true, defaultRomaji: true },
    { code: 'N4', title: 'JLPT N4 — Sơ cấp', description: 'Hội thoại sơ cấp', defaultFurigana: true, defaultRomaji: false },
    { code: 'N3', title: 'JLPT N3 — Trung cấp', description: 'Đọc hiểu & giao tiếp', defaultFurigana: false, defaultRomaji: false },
    { code: 'N2', title: 'JLPT N2 — Trung cao cấp', description: 'Công sở & tin tức', defaultFurigana: false, defaultRomaji: false },
    { code: 'N1', title: 'JLPT N1 — Cao cấp', description: 'Học thuật & chuyên môn', defaultFurigana: false, defaultRomaji: false },
  ],
  units: [
    {
      id: 1,
      unitNumber: 1,
      title: 'Chào hỏi & Giới thiệu bản thân',
      description: 'Học các câu chào cơ bản, tự giới thiệu tên và quốc tịch.',
      themeColor: '#58CC02',
      lessons: [
        { id: 1, lessonOrder: 1, title: 'Xin chào & Tạm biệt', lessonType: 'STANDARD', xpReward: 15, legendaryGemCost: 100, status: 'ACTIVE' },
        { id: 2, lessonOrder: 2, title: 'Cảm ơn & Xin lỗi', lessonType: 'STANDARD', xpReward: 15, legendaryGemCost: 100, status: 'LOCKED' },
        { id: 3, lessonOrder: 3, title: 'Giới thiệu bản thân', lessonType: 'STANDARD', xpReward: 15, legendaryGemCost: 100, status: 'LOCKED' },
        { id: 4, lessonOrder: 4, title: 'Ôn tập Unit 1', lessonType: 'REVIEW', xpReward: 20, legendaryGemCost: 100, status: 'LOCKED' },
      ],
    },
    {
      id: 2,
      unitNumber: 2,
      title: 'Đồ ăn & Gọi món',
      description: 'Từ vựng món ăn quen thuộc, trợ từ を và động từ 食べる・飲む.',
      themeColor: '#1CB0F6',
      lessons: [
        { id: 5, lessonOrder: 1, title: 'Cơm, nước và trà', lessonType: 'STANDARD', xpReward: 15, legendaryGemCost: 100, status: 'LOCKED' },
        { id: 6, lessonOrder: 2, title: 'Gọi món ở nhà hàng', lessonType: 'STANDARD', xpReward: 15, legendaryGemCost: 100, status: 'LOCKED' },
      ],
    },
  ],
};

export async function fetchLearningPath(levelCode: JlptLevelCode): Promise<LearningPathResponse> {
  try {
    const { data } = await apiClient.get<ApiResponse<LearningPathResponse>>(
      `/jlpt-levels/${levelCode}/path`,
    );
    return data.data;
  } catch {
    return {
      ...FALLBACK_PATH,
      level: FALLBACK_PATH.allLevels.find((l) => l.code === levelCode) ?? FALLBACK_PATH.level,
    };
  }
}
