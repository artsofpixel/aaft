/**
 * Reusable Redux selectors.
 * Using createSelector from RTK so derived data is memoized
 * and components don't re-render unless the inputs actually change.
 */
import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './store';

// ─── Auth selectors ──────────────────────────────────
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;
export const selectUserRole = (state: RootState) => state.auth.user?.role ?? null;
export const selectAuthLoading = (state: RootState) => state.auth.loading;

// ─── Courses selectors ───────────────────────────────
export const selectAllCourses = (state: RootState) => state.courses.courses;
export const selectSelectedCourse = (state: RootState) => state.courses.selectedCourse;
export const selectCoursesLoading = (state: RootState) => state.courses.loading;

// filtered courses – takes a search term via a factory
export const makeSelectFilteredCourses = (searchTerm: string) =>
  createSelector([selectAllCourses], (courses) => {
    if (!searchTerm.trim()) return courses;
    const lower = searchTerm.toLowerCase();
    return courses.filter(
      (c) =>
        c.title.toLowerCase().includes(lower) ||
        c.description.toLowerCase().includes(lower)
    );
  });

// ─── Students selectors ──────────────────────────────
export const selectAllStudents = (state: RootState) => state.students.students;
export const selectSelectedStudent = (state: RootState) => state.students.selectedStudent;
export const selectStudentsLoading = (state: RootState) => state.students.loading;

export const makeSelectFilteredStudents = (searchTerm: string) =>
  createSelector([selectAllStudents], (students) => {
    if (!searchTerm.trim()) return students;
    const lower = searchTerm.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(lower) ||
        s.email.toLowerCase().includes(lower)
    );
  });

// ─── Progress selectors ──────────────────────────────
export const selectVideoProgress = (state: RootState) => state.progress.videoProgress;
export const selectCourseProgress = (state: RootState) => state.progress.courseProgress;
export const selectProgressLoading = (state: RootState) => state.progress.loading;

// total completed lessons count
export const selectCompletedLessonsCount = createSelector(
  [selectVideoProgress],
  (vp) => Object.values(vp).filter((p) => p.isCompleted).length
);

// total watch time in seconds
export const selectTotalWatchTime = createSelector(
  [selectVideoProgress],
  (vp) => Object.values(vp).reduce((acc, p) => acc + p.lastWatched, 0)
);

// returns how many courses are 100% complete
export const selectCompletedCoursesCount = createSelector(
  [selectAllCourses, selectCourseProgress],
  (courses, cp) => courses.filter((c) => cp[c.id]?.percentage === 100).length
);

// ─── UI selectors ────────────────────────────────────
export const selectSidebarOpen = (state: RootState) => state.ui.sidebarOpen;
export const selectTheme = (state: RootState) => state.ui.theme;
export const selectNotifications = (state: RootState) => state.ui.notifications;

// combined loading – handy for global loading indicators
export const selectAnyLoading = createSelector(
  [selectAuthLoading, selectCoursesLoading, selectStudentsLoading, selectProgressLoading],
  (auth, courses, students, progress) => auth || courses || students || progress
);
