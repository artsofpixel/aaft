/**
 * StudentCourseCard — reusable card for the student's course listing.
 * Extracted from the courses page so it can be reused in dashboard or elsewhere.
 */
'use client';

import { memo } from 'react';
import Link from 'next/link';
import ProgressBar from '@/components/common/ProgressBar';
import { formatDurationHuman } from '@/utils';
import type { Course, CourseProgressInfo } from '@/types';
import { FiPlay, FiClock } from 'react-icons/fi';

interface Props {
  course: Course;
  progress?: CourseProgressInfo;
}

function StudentCourseCard({ course, progress }: Props) {
  const pct = progress?.percentage || 0;
  const totalDuration = course.lessons.reduce((a, l) => a + l.duration, 0);

  return (
    <Link
      href={`/student/courses/${course.id}`}
      className="group bg-surface border border-border rounded-2xl overflow-hidden hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all"
    >
      {/* Thumbnail */}
      <div className="h-40 bg-gradient-to-br from-card to-card-hover flex items-center justify-center relative">
        <FiPlay className="w-10 h-10 text-primary/40 group-hover:text-primary group-hover:scale-110 transition-all" />
        {pct === 100 && (
          <div className="absolute top-3 left-3 px-2 py-0.5 bg-success/90 text-white text-xs font-medium rounded-full">
            Completed ✓
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="h-1 bg-black/20">
            <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">{course.title}</h3>
        <p className="text-sm text-muted line-clamp-2 mb-4">{course.description}</p>
        <div className="flex items-center justify-between text-xs text-muted mb-3">
          <span>{course.lessons.length} lessons</span>
          <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {formatDurationHuman(totalDuration)}</span>
        </div>
        <ProgressBar percentage={pct} size="sm" color={pct === 100 ? 'success' : 'primary'} />
      </div>
    </Link>
  );
}

export default memo(StudentCourseCard);
