/**
 * StudentStatsRow — extracted from dashboard page.
 * Renders the row of user-specific stats at the top.
 */
'use client';

import { memo } from 'react';
import StatsCard from '@/components/common/StatsCard';
import { FiBook, FiCheckCircle, FiClock, FiTrendingUp } from 'react-icons/fi';
import { formatDurationHuman } from '@/utils';

interface Props {
  enrolledCount: number;
  completedLessons: number;
  totalLessons: number;
  totalWatchTime: number; // seconds
  completedCourses: number;
}

function StudentStatsRow({ enrolledCount, completedLessons, totalLessons, totalWatchTime, completedCourses }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard icon={<FiBook className="w-5 h-5" />} label="Enrolled Courses" value={enrolledCount} color="primary" />
      <StatsCard icon={<FiCheckCircle className="w-5 h-5" />} label="Completed Lessons" value={`${completedLessons}/${totalLessons}`} color="success" />
      <StatsCard icon={<FiClock className="w-5 h-5" />} label="Total Watch Time" value={formatDurationHuman(totalWatchTime)} color="accent" />
      <StatsCard icon={<FiTrendingUp className="w-5 h-5" />} label="Completed Courses" value={completedCourses} color="warning" />
    </div>
  );
}

export default memo(StudentStatsRow);
