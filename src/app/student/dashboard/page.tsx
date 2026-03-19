'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchStudentCourses } from '@/store/slices/coursesSlice';
import { fetchVideoProgress, fetchAllCourseProgress } from '@/store/slices/progressSlice';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import StatsCard from '@/components/common/StatsCard';
import ProgressBar from '@/components/common/ProgressBar';
import { formatDurationHuman } from '@/utils';
import { FiBook, FiCheckCircle, FiClock, FiTrendingUp } from 'react-icons/fi';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b'];

export default function StudentDashboard() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { courses, loading } = useAppSelector((s) => s.courses);
  const { videoProgress, courseProgress } = useAppSelector((s) => s.progress);

  useEffect(() => {
    if (user) {
      console.log('[StudentDashboard] loading data for', user.name);
      dispatch(fetchStudentCourses(user.id));
      dispatch(fetchVideoProgress(user.id));
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (courses.length > 0) {
      dispatch(fetchAllCourseProgress(courses.map((c) => c.id)));
    }
  }, [dispatch, courses]);

  if (loading) return <LoadingSpinner fullScreen />;

  const totalLessons = courses.reduce((a, c) => a + c.lessons.length, 0);
  const completedLessons = Object.values(videoProgress).filter((p) => p.isCompleted).length;
  const totalWatchTime = Object.values(videoProgress).reduce((a, p) => a + p.lastWatched, 0);
  const completedCourses = courses.filter((c) => {
    const cp = courseProgress[c.id];
    return cp && cp.percentage === 100;
  }).length;
  const inProgressCourses = courses.length - completedCourses;

  const pieData = [
    { name: 'Completed', value: completedCourses },
    { name: 'In Progress', value: inProgressCourses },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-muted text-sm mt-1">Here&apos;s your learning progress</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={<FiBook className="w-5 h-5" />} label="Enrolled Courses" value={courses.length} color="primary" />
        <StatsCard icon={<FiCheckCircle className="w-5 h-5" />} label="Completed Lessons" value={`${completedLessons}/${totalLessons}`} color="success" />
        <StatsCard icon={<FiClock className="w-5 h-5" />} label="Total Watch Time" value={formatDurationHuman(totalWatchTime)} color="accent" />
        <StatsCard icon={<FiTrendingUp className="w-5 h-5" />} label="Completed Courses" value={completedCourses} color="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Course status chart */}
        <div className="bg-surface border border-border rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4">Course Status</h3>
          {pieData.length > 0 ? (
            <div className="h-56 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted text-sm text-center py-12">No data yet</p>
          )}
        </div>

        {/* Course progress list */}
        <div className="bg-surface border border-border rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4">Course Progress</h3>
          <div className="space-y-4">
            {courses.map((course) => {
              const cp = courseProgress[course.id];
              const pct = cp?.percentage || 0;
              return (
                <div key={course.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium truncate pr-4">{course.title}</span>
                    <span className="text-xs text-muted whitespace-nowrap">{cp?.completedLessons || 0}/{cp?.totalLessons || course.lessons.length}</span>
                  </div>
                  <ProgressBar percentage={pct} size="sm" color={pct === 100 ? 'success' : pct > 50 ? 'accent' : 'primary'} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
