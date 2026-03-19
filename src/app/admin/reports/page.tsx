'use client';

import { useEffect, useState, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchStudents } from '@/store/slices/studentsSlice';
import { fetchCourses } from '@/store/slices/coursesSlice';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ProgressBar from '@/components/common/ProgressBar';
import { apiGetAllReports, apiGetCourseReport } from '@/services/api';
import type { StudentReport, CourseReport } from '@/types';
import { formatDurationHuman } from '@/utils';
import { FiFilter, FiUsers, FiBook } from 'react-icons/fi';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function ReportsPage() {
  const dispatch = useAppDispatch();
  const { students, loading: sl } = useAppSelector((s) => s.students);
  const { courses, loading: cl } = useAppSelector((s) => s.courses);
  const [view, setView] = useState<'students' | 'courses'>('students');
  const [studentReports, setStudentReports] = useState<StudentReport[]>([]);
  const [courseReports, setCourseReports] = useState<CourseReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(true);

  useEffect(() => {
    dispatch(fetchStudents());
    dispatch(fetchCourses());
  }, [dispatch]);

  // fetch actual report data from our API layer instead of using random values
  useEffect(() => {
    const loadReports = async () => {
      setReportsLoading(true);
      try {
        console.log('[Reports] fetching student reports...');
        const sReports = await apiGetAllReports();
        setStudentReports(sReports);
        console.log('[Reports] got', sReports.length, 'student reports');
      } catch (err) {
        console.error('[Reports] failed to load student reports:', err);
      }
      setReportsLoading(false);
    };
    loadReports();
  }, []);

  // load course reports when switching to course view
  useEffect(() => {
    if (view !== 'courses' || courses.length === 0) return;
    const loadCourseReports = async () => {
      setReportsLoading(true);
      try {
        console.log('[Reports] fetching course reports...');
        const reports = await Promise.all(courses.map((c) => apiGetCourseReport(c.id)));
        setCourseReports(reports);
      } catch (err) {
        console.error('[Reports] failed to load course reports:', err);
      }
      setReportsLoading(false);
    };
    loadCourseReports();
  }, [view, courses]);

  // memoize chart data so it only recomputes when the source data changes
  const studentChartData = useMemo(
    () =>
      studentReports.map((r) => ({
        name: r.student.name.split(' ')[0],
        enrolled: r.coursesEnrolled,
        completed: r.coursesCompleted,
        watchTime: r.totalWatchTime,
        progress: r.coursesEnrolled > 0 ? Math.round((r.coursesCompleted / r.coursesEnrolled) * 100) : 0,
      })),
    [studentReports]
  );

  const courseChartData = useMemo(
    () =>
      courseReports.map((r) => ({
        name: r.course.title.length > 15 ? r.course.title.slice(0, 15) + '…' : r.course.title,
        enrolled: r.totalEnrolled,
        avgCompletion: r.avgCompletion,
        lessons: r.course.lessons.length,
      })),
    [courseReports]
  );

  if ((sl || cl) && students.length === 0) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-muted text-sm mt-1">Track progress and performance</p>
        </div>
        <div className="flex items-center gap-2 bg-surface border border-border rounded-xl p-1">
          <button
            onClick={() => setView('students')}
            className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${view === 'students' ? 'bg-primary text-white' : 'text-muted hover:text-foreground'}`}
          >
            <FiUsers className="w-3 h-3" /> By Student
          </button>
          <button
            onClick={() => setView('courses')}
            className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${view === 'courses' ? 'bg-primary text-white' : 'text-muted hover:text-foreground'}`}
          >
            <FiBook className="w-3 h-3" /> By Course
          </button>
        </div>
      </div>

      {reportsLoading ? (
        <LoadingSpinner fullScreen />
      ) : view === 'students' ? (
        <>
          {/* Student completion chart */}
          <div className="bg-surface border border-border rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-4">Student Completion Rates</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentChartData}>
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: 13 }} />
                  <Bar dataKey="enrolled" fill="#6366f1" radius={[4, 4, 0, 0]} name="Enrolled" />
                  <Bar dataKey="completed" fill="#10b981" radius={[4, 4, 0, 0]} name="Completed" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Student table */}
          <div className="bg-surface border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted bg-surface-hover/50">
                    <th className="px-5 py-3 font-medium">Student</th>
                    <th className="px-5 py-3 font-medium">Enrolled</th>
                    <th className="px-5 py-3 font-medium">Completed</th>
                    <th className="px-5 py-3 font-medium">Watch Time</th>
                    <th className="px-5 py-3 font-medium w-40">Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {studentChartData.map((r, i) => (
                    <tr key={i} className="border-t border-border/50 hover:bg-surface-hover/50 transition-colors">
                      <td className="px-5 py-3 font-medium">{studentReports[i]?.student.name}</td>
                      <td className="px-5 py-3 text-muted">{r.enrolled}</td>
                      <td className="px-5 py-3 text-muted">{r.completed}</td>
                      <td className="px-5 py-3 text-muted">{formatDurationHuman(r.watchTime)}</td>
                      <td className="px-5 py-3">
                        <ProgressBar percentage={r.progress} size="sm" color={r.progress >= 70 ? 'success' : r.progress >= 40 ? 'warning' : 'primary'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Course chart */}
          <div className="bg-surface border border-border rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-4">Average Completion by Course</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={courseChartData}>
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontSize: 13 }} />
                  <Bar dataKey="avgCompletion" fill="#22d3ee" radius={[4, 4, 0, 0]} name="Avg. Completion %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Course table */}
          <div className="bg-surface border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted bg-surface-hover/50">
                    <th className="px-5 py-3 font-medium">Course</th>
                    <th className="px-5 py-3 font-medium">Enrolled</th>
                    <th className="px-5 py-3 font-medium">Lessons</th>
                    <th className="px-5 py-3 font-medium w-40">Avg. Completion</th>
                  </tr>
                </thead>
                <tbody>
                  {courseReports.map((r, i) => (
                    <tr key={i} className="border-t border-border/50 hover:bg-surface-hover/50 transition-colors">
                      <td className="px-5 py-3 font-medium">{r.course.title}</td>
                      <td className="px-5 py-3 text-muted">{r.totalEnrolled}</td>
                      <td className="px-5 py-3 text-muted">{r.course.lessons.length}</td>
                      <td className="px-5 py-3">
                        <ProgressBar percentage={r.avgCompletion} size="sm" color={r.avgCompletion >= 60 ? 'success' : 'accent'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
