// ──── User & Auth ────
export type UserRole = 'admin' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// ──── Lesson ────
export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string; // YouTube video ID
  duration: number; // seconds
  order: number;
}

// ──── Course ────
export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  lessons: Lesson[];
  createdAt: string;
}

// ──── Student ────
export interface Student {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  enrolledCourseIds: string[];
  createdAt: string;
}

// ──── Enrollment ────
export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
}

// ──── Progress ────
export interface VideoProgress {
  lessonId: string;
  courseId: string;
  lastWatched: number; // seconds
  percentage: number;
  isCompleted: boolean;
}

export interface CourseProgressInfo {
  courseId: string;
  completedLessons: number;
  totalLessons: number;
  percentage: number;
}

// ──── Notification ────
export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  timestamp: number;
}

// ──── Redux State Shapes ────
export interface CoursesState {
  courses: Course[];
  selectedCourse: Course | null;
  loading: boolean;
  error: string | null;
}

export interface StudentsState {
  students: Student[];
  selectedStudent: Student | null;
  loading: boolean;
  error: string | null;
}

export interface ProgressState {
  videoProgress: Record<string, VideoProgress>;
  courseProgress: Record<string, CourseProgressInfo>;
  loading: boolean;
  error: string | null;
}

export interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  notifications: Notification[];
}

// ──── API payloads ────
export interface LoginPayload {
  email: string;
  password: string;
}

export interface CreateStudentPayload {
  name: string;
  email: string;
}

export interface UpdateStudentPayload {
  id: string;
  name: string;
  email: string;
}

export interface CreateCoursePayload {
  title: string;
  description: string;
  thumbnail?: string;
}

export interface UpdateCoursePayload {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
}

export interface CreateLessonPayload {
  courseId: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: number;
}

export interface UpdateLessonPayload {
  id: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: number;
}

export interface AssignCoursesPayload {
  studentId: string;
  courseIds: string[];
}

export interface UpdateProgressPayload {
  lessonId: string;
  courseId: string;
  lastWatched: number;
  percentage: number;
}

// ──── Report types ────
export interface StudentReport {
  student: Student;
  coursesEnrolled: number;
  coursesCompleted: number;
  totalWatchTime: number;
  courseDetails: {
    course: Course;
    progress: number;
    completedLessons: number;
    totalLessons: number;
  }[];
}

export interface CourseReport {
  course: Course;
  totalEnrolled: number;
  avgCompletion: number;
  studentDetails: {
    student: Student;
    progress: number;
    completedLessons: number;
  }[];
}
