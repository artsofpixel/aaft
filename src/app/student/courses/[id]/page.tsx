'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCourse } from '@/store/slices/coursesSlice';
import { fetchVideoProgress, fetchCourseProgress } from '@/store/slices/progressSlice';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ProgressBar from '@/components/common/ProgressBar';
import { formatDuration } from '@/utils';
import Link from 'next/link';
import { FiArrowLeft, FiPlay, FiCheckCircle, FiClock, FiCircle } from 'react-icons/fi';

// NOTE: formatDuration imported from @/utils

export default function StudentCourseView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { selectedCourse: course, loading } = useAppSelector((s) => s.courses);
  const { videoProgress, courseProgress } = useAppSelector((s) => s.progress);

  useEffect(() => {
    if (id) {
      console.log('[StudentCourseView] loading course', id);
      dispatch(fetchCourse(id));
      dispatch(fetchCourseProgress(id));
    }
    if (user) {
      dispatch(fetchVideoProgress(user.id));
    }
  }, [id, user, dispatch]);

  if (loading || !course) return <LoadingSpinner fullScreen />;

  const cp = courseProgress[course.id];
  const pct = cp?.percentage || 0;
  const sortedLessons = [...course.lessons].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6 animate-fadeIn">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-muted hover:text-foreground text-sm transition-colors">
        <FiArrowLeft className="w-4 h-4" /> Back to Courses
      </button>

      {/* Course header */}
      <div className="bg-surface border border-border rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">{course.title}</h1>
            <p className="text-sm text-muted mt-1">{course.description}</p>
            <div className="flex items-center gap-4 mt-3 text-xs text-muted">
              <span>{course.lessons.length} lessons</span>
              <span>{cp?.completedLessons || 0} completed</span>
            </div>
          </div>
          <div className="w-full md:w-48">
            <ProgressBar percentage={pct} color={pct === 100 ? 'success' : 'primary'} />
          </div>
        </div>
      </div>

      {/* Lesson list */}
      <div className="space-y-2">
        {sortedLessons.map((lesson, i) => {
          const vp = videoProgress[lesson.id];
          const isCompleted = vp?.isCompleted || false;
          const inProgress = vp && vp.percentage > 0 && !isCompleted;

          return (
            <Link
              key={lesson.id}
              href={`/student/courses/${course.id}/lessons/${lesson.id}`}
              className={`flex items-center gap-4 p-4 rounded-xl border transition-all group ${
                isCompleted
                  ? 'bg-success/5 border-success/20 hover:border-success/40'
                  : 'bg-surface border-border hover:border-primary/30'
              }`}
            >
              {/* Status icon */}
              <div className="shrink-0">
                {isCompleted ? (
                  <FiCheckCircle className="w-5 h-5 text-success" />
                ) : inProgress ? (
                  <div className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                ) : (
                  <FiCircle className="w-5 h-5 text-muted" />
                )}
              </div>

              {/* Lesson number */}
              <div className="w-8 h-8 rounded-lg bg-surface-hover flex items-center justify-center text-sm font-bold text-muted shrink-0">
                {i + 1}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium group-hover:text-primary transition-colors">{lesson.title}</h4>
                <p className="text-xs text-muted truncate">{lesson.description}</p>
              </div>

              {/* Duration + progress */}
              <div className="flex items-center gap-3 shrink-0">
                {inProgress && (
                  <span className="text-xs text-primary font-medium">{Math.round(vp.percentage)}%</span>
                )}
                <span className="text-xs text-muted flex items-center gap-1">
                  <FiClock className="w-3 h-3" /> {formatDuration(lesson.duration)}
                </span>
                <FiPlay className="w-4 h-4 text-muted group-hover:text-primary transition-colors" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
