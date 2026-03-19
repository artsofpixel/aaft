'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchStudents, assignCourses, unassignCourse } from '@/store/slices/studentsSlice';
import { fetchCourses } from '@/store/slices/coursesSlice';
import { addNotification } from '@/store/slices/uiSlice';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { FiCheck, FiX, FiUsers, FiBook } from 'react-icons/fi';

export default function AssignmentsPage() {
  const dispatch = useAppDispatch();
  const { students, loading: studentsLoading } = useAppSelector((s) => s.students);
  const { courses, loading: coursesLoading } = useAppSelector((s) => s.courses);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);

  useEffect(() => {
    console.log('[Assignments] loading students and courses');
    dispatch(fetchStudents());
    dispatch(fetchCourses());
  }, [dispatch]);

  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    const student = students.find((s) => s.id === id);
    setSelectedCourseIds(student?.enrolledCourseIds || []);
  };

  const toggleCourse = (courseId: string) => {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const handleAssign = async () => {
    if (!selectedStudentId) return;
    const newCourses = selectedCourseIds.filter((id) => !selectedStudent?.enrolledCourseIds.includes(id));
    const removedCourses = (selectedStudent?.enrolledCourseIds || []).filter((id) => !selectedCourseIds.includes(id));

    if (newCourses.length > 0) {
      await dispatch(assignCourses({ studentId: selectedStudentId, courseIds: newCourses }));
    }
    for (const courseId of removedCourses) {
      await dispatch(unassignCourse({ studentId: selectedStudentId, courseId }));
    }
    console.log('[Assignments] saving enrollment changes for', selectedStudent?.name);
    dispatch(addNotification({ message: 'Enrollment updated successfully', type: 'success' }));
    dispatch(fetchStudents());
  };

  if (studentsLoading || coursesLoading) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold">Course Assignments</h1>
        <p className="text-muted text-sm mt-1">Assign and manage course enrollments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student list */}
        <div className="bg-surface border border-border rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center gap-2">
            <FiUsers className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Select Student</h3>
          </div>
          <div className="max-h-[500px] overflow-y-auto">
            {students.map((s) => (
              <button
                key={s.id}
                onClick={() => handleSelectStudent(s.id)}
                className={`w-full flex items-center gap-3 px-5 py-3 text-left text-sm hover:bg-surface-hover transition-colors border-b border-border/50 ${
                  selectedStudentId === s.id ? 'bg-primary/10 text-primary' : ''
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {s.name[0]}
                </div>
                <div className="min-w-0">
                  <p className="font-medium truncate">{s.name}</p>
                  <p className="text-xs text-muted">{s.enrolledCourseIds.length} courses</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Course selection */}
        <div className="lg:col-span-2 bg-surface border border-border rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiBook className="w-4 h-4 text-accent" />
              <h3 className="text-sm font-semibold">
                {selectedStudent ? `Courses for ${selectedStudent.name}` : 'Select a student first'}
              </h3>
            </div>
            {selectedStudent && (
              <button
                onClick={handleAssign}
                className="px-4 py-1.5 bg-primary hover:bg-primary-dark text-white text-xs font-medium rounded-lg transition-colors"
              >
                Save Changes
              </button>
            )}
          </div>
          {!selectedStudent ? (
            <div className="flex items-center justify-center h-64 text-muted text-sm">
              ← Pick a student to manage their enrollments
            </div>
          ) : (
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {courses.map((course) => {
                const enrolled = selectedCourseIds.includes(course.id);
                return (
                  <button
                    key={course.id}
                    onClick={() => toggleCourse(course.id)}
                    className={`flex items-start gap-3 p-4 rounded-xl text-left transition-all border ${
                      enrolled
                        ? 'border-primary/50 bg-primary/10'
                        : 'border-border hover:border-primary/30 hover:bg-surface-hover'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      enrolled ? 'bg-primary text-white' : 'bg-surface-hover text-muted border border-border'
                    }`}>
                      {enrolled ? <FiCheck className="w-3.5 h-3.5" /> : null}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{course.title}</p>
                      <p className="text-xs text-muted mt-0.5">{course.lessons.length} lessons</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
