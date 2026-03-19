'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCourse } from '@/store/slices/coursesSlice';
import { fetchVideoProgress } from '@/store/slices/progressSlice';
import { useVideoPlayer } from '@/hooks/useVideoPlayer';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ProgressBar from '@/components/common/ProgressBar';
import { formatDuration } from '@/utils';
import Link from 'next/link';
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiCheckCircle, FiList, FiClock } from 'react-icons/fi';

export default function VideoPlayerPage() {
  const { id: courseId, lessonId } = useParams<{ id: string; lessonId: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { selectedCourse: course, loading } = useAppSelector((s) => s.courses);
  const { videoProgress } = useAppSelector((s) => s.progress);
  const [showPlaylist, setShowPlaylist] = useState(true);

  useEffect(() => {
    if (courseId) dispatch(fetchCourse(courseId));
    if (user) dispatch(fetchVideoProgress(user.id));
  }, [courseId, user, dispatch]);

  const lesson = course?.lessons.find((l) => l.id === lessonId);
  const sortedLessons = course ? [...course.lessons].sort((a, b) => a.order - b.order) : [];
  const currentIndex = sortedLessons.findIndex((l) => l.id === lessonId);
  const prevLesson = currentIndex > 0 ? sortedLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < sortedLessons.length - 1 ? sortedLessons[currentIndex + 1] : null;

  // custom hook handles all YT iframe + progress tracking logic
  const { vp } = useVideoPlayer({
    lessonId,
    courseId,
    videoUrl: lesson?.videoUrl || '',
    lessonTitle: lesson?.title || '',
  });

  useEffect(() => {
    if (lesson) {
      console.log('[VideoPlayer] now playing:', lesson.title, '(' + lesson.videoUrl + ')');
    }
  }, [lesson]);

  if (loading || !course || !lesson) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between">
        <button onClick={() => router.push(`/student/courses/${courseId}`)} className="flex items-center gap-2 text-muted hover:text-foreground text-sm transition-colors">
          <FiArrowLeft className="w-4 h-4" /> Back to {course.title}
        </button>
        <button
          onClick={() => setShowPlaylist(!showPlaylist)}
          className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors lg:hidden"
          aria-label="Toggle playlist"
        >
          <FiList className="w-4 h-4" /> Playlist
        </button>
      </div>

      <div className="flex gap-6">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Video */}
          <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl">
            <div id="yt-player" className="absolute inset-0 w-full h-full" />
          </div>

          {/* Controls bar */}
          <div className="flex items-center justify-between mt-4">
            {prevLesson ? (
              <Link
                href={`/student/courses/${courseId}/lessons/${prevLesson.id}`}
                className="flex items-center gap-2 px-4 py-2 border border-border rounded-xl text-sm hover:bg-surface-hover transition-colors"
              >
                <FiChevronLeft className="w-4 h-4" /> Previous
              </Link>
            ) : (
              <div />
            )}

            {/* progress badge */}
            {vp && (
              <span className={`text-xs font-medium px-3 py-1 rounded-full ${vp.isCompleted ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'}`}>
                {vp.isCompleted ? 'Completed ✓' : `${vp.percentage}% watched`}
              </span>
            )}

            {nextLesson ? (
              <Link
                href={`/student/courses/${courseId}/lessons/${nextLesson.id}`}
                className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white text-sm font-medium rounded-xl transition-colors"
              >
                Next <FiChevronRight className="w-4 h-4" />
              </Link>
            ) : (
              <div />
            )}
          </div>

          {/* Lesson info card */}
          <div className="mt-4 bg-surface border border-border rounded-2xl p-5">
            <h2 className="text-lg font-bold">{lesson.title}</h2>
            <p className="text-sm text-muted mt-1">{lesson.description}</p>
            <div className="flex items-center gap-4 mt-3 text-xs text-muted">
              <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {formatDuration(lesson.duration)}</span>
              {vp?.isCompleted && (
                <span className="flex items-center gap-1 text-success"><FiCheckCircle className="w-3 h-3" /> Completed</span>
              )}
              {vp && !vp.isCompleted && vp.percentage > 0 && (
                <span className="text-primary">{vp.percentage}% watched</span>
              )}
            </div>
          </div>
        </div>

        {/* Playlist sidebar */}
        <div className={`w-80 shrink-0 bg-surface border border-border rounded-2xl overflow-hidden hidden lg:block ${showPlaylist ? '' : '!hidden'}`}>
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold">Course Playlist</h3>
            <p className="text-xs text-muted">{sortedLessons.length} lessons</p>
          </div>
          <div className="max-h-[600px] overflow-y-auto">
            {sortedLessons.map((l, i) => {
              const lp = videoProgress[l.id];
              const isCurrent = l.id === lessonId;
              return (
                <Link
                  key={l.id}
                  href={`/student/courses/${courseId}/lessons/${l.id}`}
                  className={`flex items-center gap-3 px-4 py-3 text-sm border-b border-border/50 transition-colors ${
                    isCurrent ? 'bg-primary/10 text-primary' : 'hover:bg-surface-hover'
                  }`}
                >
                  <span className="shrink-0 w-6 text-center">
                    {lp?.isCompleted ? (
                      <FiCheckCircle className="w-4 h-4 text-success mx-auto" />
                    ) : (
                      <span className="text-xs text-muted">{i + 1}</span>
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={`truncate ${isCurrent ? 'font-semibold' : 'font-medium'}`}>{l.title}</p>
                    <p className="text-xs text-muted">{formatDuration(l.duration)}</p>
                  </div>
                  {lp && !lp.isCompleted && lp.percentage > 0 && (
                    <span className="text-xs text-primary shrink-0">{lp.percentage}%</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
