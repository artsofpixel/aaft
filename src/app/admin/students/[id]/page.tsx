'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchStudent } from '@/store/slices/studentsSlice';
import { fetchCourses } from '@/store/slices/coursesSlice';
import { apiGetStudentReport } from '@/services/api';
import type { StudentReport } from '@/types';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ProgressBar from '@/components/common/ProgressBar';
import { formatDurationHuman } from '@/utils';
import { FiArrowLeft, FiMail, FiCalendar, FiBook, FiClock, FiCheckCircle } from 'react-icons/fi';

export default function StudentProfile() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { selectedStudent: student, loading } = useAppSelector((s) => s.students);
  const { courses } = useAppSelector((s) => s.courses);
  const [report, setReport] = useState<StudentReport | null>(null);
  const [reportLoading, setReportLoading] = useState(true);

  useEffect(() => {
    if (id) {
      console.log('[StudentProfile] loading student', id);
      dispatch(fetchStudent(id));
      dispatch(fetchCourses());
    }
  }, [id, dispatch]);

  // fetch the actual report data for this student
  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setReportLoading(true);
      try {
        const data = await apiGetStudentReport(id);
        console.log('[StudentProfile] got report for', data.student.name, '– courses:', data.coursesEnrolled);
        setReport(data);
      } catch (err) {
        console.error('[StudentProfile] failed to fetch report:', err);
      }
      setReportLoading(false);
    };
    load();
  }, [id]);

  const enrolledCourses = useMemo(
    () => courses.filter((c) => student?.enrolledCourseIds.includes(c.id)),
    [courses, student]
  );

  if (loading || !student) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-muted hover:text-foreground text-sm transition-colors">
        <FiArrowLeft className="w-4 h-4" /> Back to Students
      </button>

      {/* Profile card */}
      <div className="bg-surface border border-border rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-bold text-white">
            {student.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{student.name}</h1>
            <div className="flex flex-wrap items-center gap-4 mt-1 text-sm text-muted">
              <span className="flex items-center gap-1.5"><FiMail className="w-3.5 h-3.5" /> {student.email}</span>
              <span className="flex items-center gap-1.5"><FiCalendar className="w-3.5 h-3.5" /> Joined {new Date(student.createdAt).toLocaleDateString()}</span>
              <span className="flex items-center gap-1.5"><FiBook className="w-3.5 h-3.5" /> {enrolledCourses.length} courses</span>
            </div>
          </div>

          {/* Summary stats from report data */}
          {report && (
            <div className="flex gap-4 text-center">
              <div className="px-4 py-2 bg-surface-hover rounded-xl">
                <p className="text-lg font-bold text-primary">{report.coursesCompleted}</p>
                <p className="text-xs text-muted">Completed</p>
              </div>
              <div className="px-4 py-2 bg-surface-hover rounded-xl">
                <p className="text-lg font-bold text-accent">{formatDurationHuman(report.totalWatchTime)}</p>
                <p className="text-xs text-muted">Watch Time</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Enrolled courses with real progress */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Enrolled Courses</h2>
        {reportLoading ? (
          <LoadingSpinner />
        ) : enrolledCourses.length === 0 ? (
          <p className="text-muted text-sm">No courses enrolled yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrolledCourses.map((course) => {
              // use real report data for progress
              const detail = report?.courseDetails.find((d) => d.course.id === course.id);
              const progress = detail?.progress ?? 0;
              const completedLessons = detail?.completedLessons ?? 0;
              const totalLessons = detail?.totalLessons ?? course.lessons.length;

              return (
                <div key={course.id} className="bg-surface border border-border rounded-2xl p-5 hover:border-primary/30 transition-all">
                  <h3 className="font-semibold mb-1">{course.title}</h3>
                  <p className="text-sm text-muted mb-3 line-clamp-2">{course.description}</p>
                  <div className="flex items-center justify-between text-xs text-muted mb-2">
                    <span className="flex items-center gap-1">
                      <FiCheckCircle className="w-3 h-3" /> {completedLessons}/{totalLessons} lessons
                    </span>
                    {progress === 100 && (
                      <span className="text-success font-medium">Complete ✓</span>
                    )}
                  </div>
                  <ProgressBar percentage={progress} size="sm" color={progress === 100 ? 'success' : 'accent'} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
