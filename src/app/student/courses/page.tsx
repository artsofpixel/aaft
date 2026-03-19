'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchStudentCourses } from '@/store/slices/coursesSlice';
import { fetchAllCourseProgress } from '@/store/slices/progressSlice';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import SearchInput from '@/components/common/SearchInput';
import ProgressBar from '@/components/common/ProgressBar';
import { formatDurationHuman } from '@/utils';
import Link from 'next/link';
import { FiPlay, FiClock } from 'react-icons/fi';

// NOTE: using formatDurationHuman from @/utils now

export default function StudentCoursesPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { courses, loading } = useAppSelector((s) => s.courses);
  const { courseProgress } = useAppSelector((s) => s.progress);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (user) {
      console.log('[StudentCourses] fetching courses for user:', user.id);
      dispatch(fetchStudentCourses(user.id));
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (courses.length > 0) {
      dispatch(fetchAllCourseProgress(courses.map((c) => c.id)));
    }
  }, [dispatch, courses]);

  const handleSearch = useCallback((val: string) => setSearch(val), []);

  const filtered = courses.filter(
    (c) => c.title.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && courses.length === 0) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold">My Courses</h1>
        <p className="text-muted text-sm mt-1">{courses.length} enrolled courses</p>
      </div>

      <div className="max-w-sm">
        <SearchInput placeholder="Search courses..." onSearch={handleSearch} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((course) => {
          const cp = courseProgress[course.id];
          const pct = cp?.percentage || 0;
          const totalDuration = course.lessons.reduce((a, l) => a + l.duration, 0);

          return (
            <Link
              key={course.id}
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
        })}
        {filtered.length === 0 && (
          <p className="text-muted text-sm col-span-full text-center py-12">No courses found</p>
        )}
      </div>
    </div>
  );
}
