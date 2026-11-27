export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
  timestamp: string;
}

export type JlptLevelCode = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export type NodeStatus = 'LOCKED' | 'ACTIVE' | 'COMPLETED' | 'LEGENDARY';

export type ExerciseType =
  | 'WORD_BANK'
  | 'MATCH_PAIRS'
  | 'LISTENING'
  | 'FILL_BLANK'
  | 'MULTIPLE_CHOICE'
  | 'SPEAKING';

export interface UserProfile {
  id: number;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  timezone: string;
  currentJlptLevel: JlptLevelCode;
  showFurigana: boolean;
  showRomaji: boolean;
  heartsCount: number;
  nextHeartAt: string | null;
  currentStreak: number;
  longestStreak: number;
  streakFreezeCount: number;
  gems: number;
  totalXp: number;
  weeklyXp: number;
}

export interface JlptLevelSummary {
  code: JlptLevelCode;
  title: string;
  description: string;
  defaultFurigana: boolean;
  defaultRomaji: boolean;
}

export interface LessonNode {
  id: number;
  lessonOrder: number;
  title: string;
  lessonType: 'STANDARD' | 'STORY' | 'REVIEW' | 'CHECKPOINT';
  xpReward: number;
  legendaryGemCost: number;
  status: NodeStatus;
}

export interface UnitPath {
  id: number;
  unitNumber: number;
  title: string;
  description: string;
  themeColor: string;
  lessons: LessonNode[];
}

export interface LearningPathResponse {
  level: JlptLevelSummary;
  allLevels: JlptLevelSummary[];
  units: UnitPath[];
}

export interface MatchPairItem {
  id: string;
  jp: string;
  reading: string;
  vi: string;
}

export interface ExercisePayload {
  displayText?: string;
  furigana?: string;
  romaji?: string;
  ttsText?: string;
  options?: string[];
  correctAnswer?: string;
  sourceSentence?: string;
  tokens?: string[];
  correctTokens?: string[];
  sentenceBefore?: string;
  sentenceAfter?: string;
  furiganaBefore?: string;
  furiganaAfter?: string;
  translation?: string;
  pairs?: MatchPairItem[];
  expectedSpeech?: string;
}

export interface LessonExercise {
  id: number;
  vocabularyId: number | null;
  exerciseOrder: number;
  exerciseType: ExerciseType;
  prompt: string;
  payload: ExercisePayload;
  audioUrl: string | null;
  imageUrl: string | null;
}

export interface StartSessionResponse {
  sessionId: string;
  lessonId: number;
  lessonTitle: string;
  heartsRemaining: number;
  preloadAudioUrls: string[];
  exercises: LessonExercise[];
}

export interface CompleteSessionResponse {
  xpEarned: number;
  comboBonus: number;
  perfectBonus: boolean;
  newStreak: number;
  heartsRemaining: number;
  gemsEarned: number;
  totalXp: number;
}

export interface ShopItem {
  id: number;
  code: string;
  name: string;
  description: string;
  gemCost: number;
  maxQuantity: number;
}

export interface LeagueStanding {
  rank: number;
  userId: number;
  username: string;
  displayName: string;
  weeklyXp: number;
  currentUser: boolean;
  zone: 'PROMOTION' | 'SAFE' | 'DEMOTION';
}

export interface CurrentLeagueResponse {
  roomId: number;
  tier: string;
  weekStartDate: string;
  standings: LeagueStanding[];
}

export interface DueReviewItem {
  vocabularyId: number;
  word: string;
  reading: string;
  furiganaMarkup: string | null;
  romaji: string | null;
  meaningVi: string | null;
  meaningEn: string | null;
  audioUrl: string | null;
  exampleSentenceJp: string | null;
  exampleSentenceVi: string | null;
  intervalDays: number;
  lapses: number;
  nextReviewAt: string;
}
