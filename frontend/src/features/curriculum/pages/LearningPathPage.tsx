import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Check, Crown, FastForward, Lock, Play, Star } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { fetchLearningPath } from '@/features/curriculum/api/curriculumApi';
import type { JlptLevelCode, LessonNode } from '@/shared/types/api';

const SNAKE_OFFSETS = [0, -48, -72, -48, 0, 48, 72, 48];

export const LearningPathPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, setJlptLevel } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['learning-path', user.currentJlptLevel],
    queryFn: () => fetchLearningPath(user.currentJlptLevel),
  });

  const handleOpenLesson = (lesson: LessonNode) => {
    if (lesson.status === 'LOCKED') return;
    navigate(`/lesson/${lesson.id}`);
  };

  return (
    <div className="space-y-8">
      {/* JLPT Section Switcher (N5 -> N1) */}
      <section className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        {(['N5', 'N4', 'N3', 'N2', 'N1'] as JlptLevelCode[]).map((code) => {
          const active = user.currentJlptLevel === code;
          return (
            <button
              key={code}
              onClick={() => setJlptLevel(code)}
              className={`flex-1 min-w-[64px] py-2.5 px-3 rounded-xl font-black text-sm transition-all ${
                active
                  ? 'bg-brand-green text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {code}
            </button>
          );
        })}
      </section>

      {isLoading || !data ? (
        <div className="py-16 text-center text-slate-400 font-bold">Đang tải lộ trình học...</div>
      ) : (
        <div className="space-y-10">
          {data.units.map((unit) => (
            <div key={unit.id} className="space-y-8">
              {/* Unit Banner */}
              <div
                className="rounded-3xl p-5 text-white shadow-md flex items-center justify-between gap-4"
                style={{ backgroundColor: unit.themeColor }}
              >
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-widest opacity-90">
                    {data.level.code} • Unit {unit.unitNumber}
                  </p>
                  <h2 className="text-xl font-black mt-0.5">{unit.title}</h2>
                  <p className="text-sm opacity-90 mt-1">{unit.description}</p>
                </div>
                {unit.unitNumber > 1 && (
                  <button
                    onClick={() => navigate(`/lesson/${unit.lessons[0]?.id ?? 1}`)}
                    className="shrink-0 flex items-center gap-1.5 bg-white/20 hover:bg-white/30 backdrop-blur px-3.5 py-2 rounded-xl text-xs font-black uppercase"
                  >
                    <FastForward className="w-4 h-4" />
                    Jump Here
                  </button>
                )}
              </div>

              {/* Snake Path Nodes */}
              <div className="flex flex-col items-center gap-7 py-2">
                {unit.lessons.map((lesson, idx) => {
                  const offsetX = SNAKE_OFFSETS[idx % SNAKE_OFFSETS.length];
                  const isActive = lesson.status === 'ACTIVE';
                  const isCompleted = lesson.status === 'COMPLETED';
                  const isLegendary = lesson.status === 'LEGENDARY';
                  const isLocked = lesson.status === 'LOCKED';

                  const nodeColor = isLegendary
                    ? 'bg-brand-gold border-brand-goldDark text-slate-900'
                    : isActive
                      ? 'bg-brand-green border-brand-greenDark text-white'
                      : isCompleted
                        ? 'bg-brand-blue border-brand-blueDark text-white'
                        : 'bg-slate-200 border-slate-300 text-slate-400';

                  return (
                    <motion.div
                      key={lesson.id}
                      style={{ x: offsetX }}
                      whileHover={isLocked ? undefined : { scale: 1.06 }}
                      className="relative flex flex-col items-center"
                    >
                      {isActive && (
                        <motion.span
                          animate={{ y: [0, -4, 0] }}
                          transition={{ repeat: Infinity, duration: 1.6 }}
                          className="mb-2 px-3 py-1 rounded-xl bg-white border-2 border-slate-200 text-brand-green font-black text-xs uppercase shadow-sm"
                        >
                          START
                        </motion.span>
                      )}

                      <button
                        onClick={() => handleOpenLesson(lesson)}
                        disabled={isLocked}
                        className={`w-20 h-20 rounded-full border-b-[6px] flex items-center justify-center shadow-md transition-all ${nodeColor} ${
                          isLocked ? 'cursor-not-allowed' : 'cursor-pointer active:translate-y-1 active:border-b-0'
                        }`}
                      >
                        {isLegendary ? (
                          <Crown className="w-8 h-8" />
                        ) : isCompleted ? (
                          <Check className="w-8 h-8 stroke-[3]" />
                        ) : isActive ? (
                          <Play className="w-8 h-8 fill-current ml-1" />
                        ) : lesson.lessonType === 'REVIEW' ? (
                          <Star className="w-7 h-7" />
                        ) : (
                          <Lock className="w-7 h-7" />
                        )}
                      </button>

                      <span className="mt-2 text-xs font-extrabold text-slate-700 text-center max-w-[140px]">
                        {lesson.title}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
