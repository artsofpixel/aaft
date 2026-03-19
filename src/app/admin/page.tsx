'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchStudents } from '@/store/slices/studentsSlice';
import { fetchCourses } from '@/store/slices/coursesSlice';
import StatsCard from '@/components/common/StatsCard';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { getInitials } from '@/utils';
import { FiUsers, FiBook, FiTrendingUp, FiAward } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const dispatch = useAppDispatch();
  const { students, loading: studentsLoading } = useAppSelector((s) => s.students);
  const { courses, loading: coursesLoading } = useAppSelector((s) => s.courses);

  useEffect(() => {
    console.log('[AdminDashboard] loading initial data');
    dispatch(fetchStudents());
    dispatch(fetchCourses());
  }, [dispatch]);

  if (studentsLoading || coursesLoading) return <LoadingSpinner fullScreen />;

  console.log('[AdminDashboard] rendering with', students.length, 'students,', courses.length, 'courses');

  const totalEnrollments = students.reduce((acc, s) => acc + s.enrolledCourseIds.length, 0);

  const enrollmentData = courses.map((c) => ({
    name: c.title.length > 15 ? c.title.slice(0, 15) + '…' : c.title,
    students: students.filter((s) => s.enrolledCourseIds.includes(c.id)).length,
  }));

  const courseDistribution = courses.map((c) => ({
    name: c.title,
    value: students.filter((s) => s.enrolledCourseIds.includes(c.id)).length,
  }));

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted text-sm mt-1">Overview of your learning platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={<FiUsers className="w-5 h-5" />} label="Total Students" value={students.length} color="primary" />
        <StatsCard icon={<FiBook className="w-5 h-5" />} label="Total Courses" value={courses.length} color="accent" />
        <StatsCard icon={<FiTrendingUp className="w-5 h-5" />} label="Total Enrollments" value={totalEnrollments} color="success" />
        <StatsCard icon={<FiAward className="w-5 h-5" />} label="Total Lessons" value={courses.reduce((a, c) => a + c.lessons.length, 0)} color="warning" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-surface border border-border rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4">Enrollments by Course</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enrollmentData}>
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: 13 }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
                <Bar dataKey="students" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-surface border border-border rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4">Course Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={courseDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }: { name?: string; percent?: number }) => `${(name || '').slice(0, 12)}… ${((percent || 0) * 100).toFixed(0)}%`}>
                  {courseDistribution.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent students */}
      <div className="bg-surface border border-border rounded-2xl p-5">
        <h3 className="text-sm font-semibold mb-4">Recent Students</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted border-b border-border">
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium">Email</th>
                <th className="pb-3 font-medium">Courses</th>
                <th className="pb-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {students.slice(0, 5).map((s) => (
                <tr key={s.id} className="border-b border-border/50 hover:bg-surface-hover/50 transition-colors">
                  <td className="py-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold text-white">
                      {getInitials(s.name)}
                    </div>
                    {s.name}
                  </td>
                  <td className="py-3 text-muted">{s.email}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">{s.enrolledCourseIds.length} courses</span>
                  </td>
                  <td className="py-3 text-muted">{new Date(s.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
