import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { ProgressState, UpdateProgressPayload, CourseProgressInfo } from '@/types';
import { apiGetVideoProgress, apiUpdateVideoProgress, apiGetCourseProgress } from '@/services/api';

const initialState: ProgressState = {
  videoProgress: {},
  courseProgress: {},
  loading: false,
  error: null,
};

export const fetchVideoProgress = createAsyncThunk('progress/fetchVideo', async (studentId: string) => {
  console.log('[progressSlice] fetching video progress for student:', studentId);
  return await apiGetVideoProgress(studentId);
});

export const updateVideoProgress = createAsyncThunk('progress/updateVideo', async (payload: UpdateProgressPayload) => {
  // only log occasionally to avoid spamming the console (runs every 5s)
  if (payload.percentage % 10 === 0) {
    console.log(`[progressSlice] lesson ${payload.lessonId}: ${payload.percentage}%`);
  }
  return await apiUpdateVideoProgress(payload);
});

export const fetchCourseProgress = createAsyncThunk('progress/fetchCourse', async (courseId: string) => {
  return await apiGetCourseProgress(courseId);
});

export const fetchAllCourseProgress = createAsyncThunk(
  'progress/fetchAllCourses',
  async (courseIds: string[]) => {
    const results: CourseProgressInfo[] = [];
    for (const id of courseIds) {
      const progress = await apiGetCourseProgress(id);
      results.push(progress);
    }
    return results;
  }
);

const progressSlice = createSlice({
  name: 'progress',
  initialState,
  reducers: {
    clearProgressError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVideoProgress.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchVideoProgress.fulfilled, (state, action) => {
        state.loading = false;
        state.videoProgress = action.payload;
      })
      .addCase(fetchVideoProgress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch progress';
      })
      .addCase(updateVideoProgress.fulfilled, (state, action) => {
        state.videoProgress[action.payload.lessonId] = action.payload;
      })
      .addCase(fetchCourseProgress.fulfilled, (state, action) => {
        state.courseProgress[action.payload.courseId] = action.payload;
      })
      .addCase(fetchAllCourseProgress.pending, (state) => { state.loading = true; })
      .addCase(fetchAllCourseProgress.fulfilled, (state, action) => {
        state.loading = false;
        action.payload.forEach((cp) => {
          state.courseProgress[cp.courseId] = cp;
        });
      })
      .addCase(fetchAllCourseProgress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch course progress';
      });
  },
});

export const { clearProgressError } = progressSlice.actions;
export default progressSlice.reducer;
