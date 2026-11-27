import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '@/shared/components/AppShell';
import { LearningPathPage } from '@/features/curriculum/pages/LearningPathPage';
import { CharactersPage } from '@/features/characters/pages/CharactersPage';
import { LessonPlayerPage } from '@/features/lesson-player/pages/LessonPlayerPage';
import { SrsReviewPage } from '@/features/srs/pages/SrsReviewPage';
import { LeaguesPage } from '@/features/gamification/pages/LeaguesPage';
import { ShopPage } from '@/features/gamification/pages/ShopPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <LearningPathPage /> },
      { path: 'characters', element: <CharactersPage /> },
      { path: 'srs', element: <SrsReviewPage /> },
      { path: 'leagues', element: <LeaguesPage /> },
      { path: 'shop', element: <ShopPage /> },
    ],
  },
  {
    path: '/lesson/:lessonId',
    element: <LessonPlayerPage />,
  },
]);
