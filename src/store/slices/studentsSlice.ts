import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { StudentsState, Student, CreateStudentPayload, UpdateStudentPayload, AssignCoursesPayload } from '@/types';
import { apiGetStudents, apiGetStudent, apiCreateStudent, apiUpdateStudent, apiDeleteStudent, apiAssignCourses, apiUnassignCourse } from '@/services/api';

const initialState: StudentsState = {
  students: [],
  selectedStudent: null,
  loading: false,
  error: null,
};

export const fetchStudents = createAsyncThunk('students/fetchAll', async () => {
  console.log('[studentsSlice] fetching all students');
  return await apiGetStudents();
});

export const fetchStudent = createAsyncThunk('students/fetchOne', async (id: string) => {
  return await apiGetStudent(id);
});

export const createStudent = createAsyncThunk('students/create', async (payload: CreateStudentPayload) => {
  console.log('[studentsSlice] creating student:', payload.name);
  return await apiCreateStudent(payload);
});

export const updateStudent = createAsyncThunk('students/update', async (payload: UpdateStudentPayload) => {
  return await apiUpdateStudent(payload);
});

export const deleteStudent = createAsyncThunk('students/delete', async (id: string) => {
  console.log('[studentsSlice] removing student:', id);
  await apiDeleteStudent(id);
  return id;
});

export const assignCourses = createAsyncThunk('students/assignCourses', async (payload: AssignCoursesPayload) => {
  console.log('[studentsSlice] assigning', payload.courseIds.length, 'courses to student', payload.studentId);
  return await apiAssignCourses(payload);
});

export const unassignCourse = createAsyncThunk('students/unassignCourse', async ({ studentId, courseId }: { studentId: string; courseId: string }) => {
  return await apiUnassignCourse(studentId, courseId);
});

const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    setSelectedStudent(state, action: PayloadAction<Student | null>) {
      state.selectedStudent = action.payload;
    },
    clearStudentsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchStudents.fulfilled, (state, action) => { state.loading = false; state.students = action.payload; })
      .addCase(fetchStudents.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to fetch students'; })
      .addCase(fetchStudent.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchStudent.fulfilled, (state, action) => { state.loading = false; state.selectedStudent = action.payload; })
      .addCase(fetchStudent.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to fetch student'; })
      .addCase(createStudent.fulfilled, (state, action) => { state.students.push(action.payload); })
      .addCase(updateStudent.fulfilled, (state, action) => {
        const idx = state.students.findIndex((s) => s.id === action.payload.id);
        if (idx !== -1) state.students[idx] = action.payload;
        if (state.selectedStudent?.id === action.payload.id) state.selectedStudent = action.payload;
      })
      .addCase(deleteStudent.fulfilled, (state, action) => {
        state.students = state.students.filter((s) => s.id !== action.payload);
        if (state.selectedStudent?.id === action.payload) state.selectedStudent = null;
      })
      .addCase(assignCourses.fulfilled, (state, action) => {
        const idx = state.students.findIndex((s) => s.id === action.payload.id);
        if (idx !== -1) state.students[idx] = action.payload;
        if (state.selectedStudent?.id === action.payload.id) state.selectedStudent = action.payload;
      })
      .addCase(unassignCourse.fulfilled, (state, action) => {
        const idx = state.students.findIndex((s) => s.id === action.payload.id);
        if (idx !== -1) state.students[idx] = action.payload;
        if (state.selectedStudent?.id === action.payload.id) state.selectedStudent = action.payload;
      });
  },
});

export const { setSelectedStudent, clearStudentsError } = studentsSlice.actions;
export default studentsSlice.reducer;
