import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { CoursesState, Course, CreateCoursePayload, UpdateCoursePayload, CreateLessonPayload, UpdateLessonPayload } from '@/types';
import {
  apiGetCourses,
  apiGetCourse,
  apiCreateCourse,
  apiUpdateCourse,
  apiDeleteCourse,
  apiCreateLesson,
  apiUpdateLesson,
  apiDeleteLesson,
  apiGetStudentCourses,
} from '@/services/api';

const initialState: CoursesState = {
  courses: [],
  selectedCourse: null,
  loading: false,
  error: null,
};

export const fetchCourses = createAsyncThunk('courses/fetchAll', async () => {
  console.log('[coursesSlice] fetching all courses');
  const data = await apiGetCourses();
  console.log('[coursesSlice] loaded', data.length, 'courses');
  return data;
});

export const fetchCourse = createAsyncThunk('courses/fetchOne', async (id: string) => {
  return await apiGetCourse(id);
});

export const fetchStudentCourses = createAsyncThunk('courses/fetchStudentCourses', async (studentId: string) => {
  return await apiGetStudentCourses(studentId);
});

export const createCourse = createAsyncThunk('courses/create', async (payload: CreateCoursePayload) => {
  console.log('[coursesSlice] creating course:', payload.title);
  return await apiCreateCourse(payload);
});

export const updateCourse = createAsyncThunk('courses/update', async (payload: UpdateCoursePayload) => {
  return await apiUpdateCourse(payload);
});

export const deleteCourse = createAsyncThunk('courses/delete', async (id: string) => {
  console.log('[coursesSlice] deleting course:', id);
  await apiDeleteCourse(id);
  return id;
});

export const addLesson = createAsyncThunk('courses/addLesson', async (payload: CreateLessonPayload) => {
  const lesson = await apiCreateLesson(payload);
  return lesson;
});

export const editLesson = createAsyncThunk('courses/editLesson', async (payload: UpdateLessonPayload) => {
  return await apiUpdateLesson(payload);
});

export const removeLesson = createAsyncThunk('courses/removeLesson', async ({ lessonId, courseId }: { lessonId: string; courseId: string }) => {
  await apiDeleteLesson(lessonId);
  return { lessonId, courseId };
});

const coursesSlice = createSlice({
  name: 'courses',
  initialState,
  reducers: {
    setSelectedCourse(state, action: PayloadAction<Course | null>) {
      state.selectedCourse = action.payload;
    },
    clearCoursesError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchCourses
      .addCase(fetchCourses.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCourses.fulfilled, (state, action) => { state.loading = false; state.courses = action.payload; })
      .addCase(fetchCourses.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to fetch courses'; })
      // fetchCourse
      .addCase(fetchCourse.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCourse.fulfilled, (state, action) => { state.loading = false; state.selectedCourse = action.payload; })
      .addCase(fetchCourse.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to fetch course'; })
      // fetchStudentCourses
      .addCase(fetchStudentCourses.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchStudentCourses.fulfilled, (state, action) => { state.loading = false; state.courses = action.payload; })
      .addCase(fetchStudentCourses.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to fetch courses'; })
      // createCourse
      .addCase(createCourse.fulfilled, (state, action) => { state.courses.push(action.payload); })
      // updateCourse
      .addCase(updateCourse.fulfilled, (state, action) => {
        const idx = state.courses.findIndex((c) => c.id === action.payload.id);
        if (idx !== -1) state.courses[idx] = action.payload;
        if (state.selectedCourse?.id === action.payload.id) state.selectedCourse = action.payload;
      })
      // deleteCourse
      .addCase(deleteCourse.fulfilled, (state, action) => {
        state.courses = state.courses.filter((c) => c.id !== action.payload);
        if (state.selectedCourse?.id === action.payload) state.selectedCourse = null;
      })
      // addLesson
      .addCase(addLesson.fulfilled, (state, action) => {
        const course = state.courses.find((c) => c.id === action.payload.courseId);
        if (course) course.lessons.push(action.payload);
        if (state.selectedCourse?.id === action.payload.courseId) state.selectedCourse.lessons.push(action.payload);
      })
      // editLesson
      .addCase(editLesson.fulfilled, (state, action) => {
        const course = state.courses.find((c) => c.id === action.payload.courseId);
        if (course) {
          const idx = course.lessons.findIndex((l) => l.id === action.payload.id);
          if (idx !== -1) course.lessons[idx] = action.payload;
        }
        if (state.selectedCourse?.id === action.payload.courseId) {
          const idx = state.selectedCourse.lessons.findIndex((l) => l.id === action.payload.id);
          if (idx !== -1) state.selectedCourse.lessons[idx] = action.payload;
        }
      })
      // removeLesson
      .addCase(removeLesson.fulfilled, (state, action) => {
        const course = state.courses.find((c) => c.id === action.payload.courseId);
        if (course) course.lessons = course.lessons.filter((l) => l.id !== action.payload.lessonId);
        if (state.selectedCourse?.id === action.payload.courseId) {
          state.selectedCourse.lessons = state.selectedCourse.lessons.filter((l) => l.id !== action.payload.lessonId);
        }
      });
  },
});

export const { setSelectedCourse, clearCoursesError } = coursesSlice.actions;
export default coursesSlice.reducer;
