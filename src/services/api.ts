/**
 * Centralized Mock API Service
 * All mock data and simulated API calls live here.
 */
import type {
  User,
  Course,
  Lesson,
  Student,
  LoginPayload,
  CreateStudentPayload,
  UpdateStudentPayload,
  CreateCoursePayload,
  UpdateCoursePayload,
  CreateLessonPayload,
  UpdateLessonPayload,
  AssignCoursesPayload,
  UpdateProgressPayload,
  VideoProgress,
  CourseProgressInfo,
  StudentReport,
  CourseReport,
} from '@/types';

// ─── Helpers ─────────────────────────────────────────────
const delay = (ms = 400) => new Promise((res) => setTimeout(res, ms));
let nextId = 100;
const uid = () => String(++nextId);

// ─── Mock Data ───────────────────────────────────────────

const mockStudents: Student[] = [
  { id: 's1', name: 'Aarav Sharma', email: 'aarav@lms.io', enrolledCourseIds: ['c1', 'c2'], createdAt: '2025-11-01T10:00:00Z' },
  { id: 's2', name: 'Priya Patel', email: 'priya@lms.io', enrolledCourseIds: ['c1', 'c3'], createdAt: '2025-11-05T10:00:00Z' },
  { id: 's3', name: 'Rahul Gupta', email: 'rahul@lms.io', enrolledCourseIds: ['c2'], createdAt: '2025-11-10T10:00:00Z' },
  { id: 's4', name: 'Sneha Reddy', email: 'sneha@lms.io', enrolledCourseIds: ['c1', 'c2', 'c3'], createdAt: '2025-11-15T10:00:00Z' },
  { id: 's5', name: 'Vikram Singh', email: 'vikram@lms.io', enrolledCourseIds: ['c3'], createdAt: '2025-12-01T10:00:00Z' },
];

const mockLessons: Lesson[] = [
  // Web Dev Fundamentals lessons – using real YouTube tutorials
  { id: 'l1', courseId: 'c1', title: 'HTML Fundamentals', description: 'Learn the basics of HTML markup.', videoUrl: 'UB1O30fR-EE', duration: 620, order: 1 },
  { id: 'l2', courseId: 'c1', title: 'CSS Styling', description: 'Style your web pages with CSS.', videoUrl: 'yfoY53QXEnI', duration: 780, order: 2 },
  { id: 'l3', courseId: 'c1', title: 'JavaScript Basics', description: 'Introduction to JavaScript programming.', videoUrl: 'hdI2bqOjy3c', duration: 900, order: 3 },
  { id: 'l4', courseId: 'c1', title: 'Responsive Design', description: 'Build layouts that work on any device.', videoUrl: 'srvUrASNj0s', duration: 540, order: 4 },
  // React Mastery lessons
  { id: 'l5', courseId: 'c2', title: 'React Components', description: 'Building reusable React components.', videoUrl: 'Tn6-PIqc4UM', duration: 660, order: 1 },
  { id: 'l6', courseId: 'c2', title: 'State & Props', description: 'Managing state and passing props.', videoUrl: '4UZrsTqkcW4', duration: 720, order: 2 },
  { id: 'l7', courseId: 'c2', title: 'Hooks Deep Dive', description: 'Understanding React hooks in depth.', videoUrl: 'TNhaISOUy6Q', duration: 840, order: 3 },
  // Backend Development lessons
  { id: 'l8', courseId: 'c3', title: 'Node.js Introduction', description: 'Get started with Node.js.', videoUrl: 'TlB_eWDSMt4', duration: 600, order: 1 },
  { id: 'l9', courseId: 'c3', title: 'Express Framework', description: 'Build APIs with Express.js.', videoUrl: 'SccSCuHhOw0', duration: 750, order: 2 },
  { id: 'l10', courseId: 'c3', title: 'MongoDB Basics', description: 'Introduction to MongoDB.', videoUrl: 'ofme2o29ngU', duration: 690, order: 3 },
  { id: 'l11', courseId: 'c3', title: 'REST API Design', description: 'Best practices for RESTful APIs.', videoUrl: '-MTSQjw5DrM', duration: 580, order: 4 },
  { id: 'l12', courseId: 'c3', title: 'Authentication & JWT', description: 'Implement auth with JSON Web Tokens.', videoUrl: '7Q17ubqLfaM', duration: 820, order: 5 },
];

const mockCourses: Course[] = [
  {
    id: 'c1',
    title: 'Web Development Fundamentals',
    description: 'Master the core technologies of the web — HTML, CSS, and JavaScript. Build responsive, accessible websites from scratch.',
    thumbnail: '/thumbnails/web-dev.jpg',
    lessons: mockLessons.filter((l) => l.courseId === 'c1'),
    createdAt: '2025-10-01T10:00:00Z',
  },
  {
    id: 'c2',
    title: 'React Mastery',
    description: 'Deep dive into React.js — components, hooks, state management, and modern patterns for building production-grade SPAs.',
    thumbnail: '/thumbnails/react.jpg',
    lessons: mockLessons.filter((l) => l.courseId === 'c2'),
    createdAt: '2025-10-15T10:00:00Z',
  },
  {
    id: 'c3',
    title: 'Node.js Backend Development',
    description: 'Learn to build scalable backend services with Node.js, Express, MongoDB, and JWT authentication.',
    thumbnail: '/thumbnails/node.jpg',
    lessons: mockLessons.filter((l) => l.courseId === 'c3'),
    createdAt: '2025-11-01T10:00:00Z',
  },
];

// Student video progress (keyed by lessonId)
const mockVideoProgress: Record<string, VideoProgress> = {
  l1: { lessonId: 'l1', courseId: 'c1', lastWatched: 620, percentage: 100, isCompleted: true },
  l2: { lessonId: 'l2', courseId: 'c1', lastWatched: 500, percentage: 64, isCompleted: false },
  l3: { lessonId: 'l3', courseId: 'c1', lastWatched: 0, percentage: 0, isCompleted: false },
  l4: { lessonId: 'l4', courseId: 'c1', lastWatched: 0, percentage: 0, isCompleted: false },
  l5: { lessonId: 'l5', courseId: 'c2', lastWatched: 660, percentage: 100, isCompleted: true },
  l6: { lessonId: 'l6', courseId: 'c2', lastWatched: 360, percentage: 50, isCompleted: false },
  l7: { lessonId: 'l7', courseId: 'c2', lastWatched: 0, percentage: 0, isCompleted: false },
};

// ─── Mock Users (for login) ─────────────────────────────
const mockUsers: Record<string, User & { password: string }> = {
  'admin@lms.io': { id: 'u1', name: 'Admin User', email: 'admin@lms.io', role: 'admin', password: 'admin123' },
  'aarav@lms.io': { id: 's1', name: 'Aarav Sharma', email: 'aarav@lms.io', role: 'student', password: 'student123' },
  'priya@lms.io': { id: 's2', name: 'Priya Patel', email: 'priya@lms.io', role: 'student', password: 'student123' },
};

// ═══════════════════════════════════════════════════════════
//  AUTH API
// ═══════════════════════════════════════════════════════════

export async function apiLogin(payload: LoginPayload): Promise<{ user: User; token: string }> {
  await delay(500);
  console.log('[api] login attempt:', payload.email);
  const found = mockUsers[payload.email];
  if (!found || found.password !== payload.password) {
    console.warn('[api] invalid credentials for:', payload.email);
    throw new Error('Invalid email or password');
  }
  const { password: _, ...user } = found;
  console.log('[api] login OK, generating token for user:', user.id);
  return { user, token: `mock-jwt-token-${user.id}` };
}

// ═══════════════════════════════════════════════════════════
//  STUDENTS API (Admin)
// ═══════════════════════════════════════════════════════════

export async function apiGetStudents(): Promise<Student[]> {
  await delay();
  console.log('[api] GET /students →', mockStudents.length, 'results');
  return [...mockStudents];
}

export async function apiGetStudent(id: string): Promise<Student> {
  await delay();
  const s = mockStudents.find((s) => s.id === id);
  if (!s) throw new Error('Student not found');
  return { ...s };
}

export async function apiCreateStudent(payload: CreateStudentPayload): Promise<Student> {
  await delay();
  const student: Student = {
    id: uid(),
    name: payload.name,
    email: payload.email,
    enrolledCourseIds: [],
    createdAt: new Date().toISOString(),
  };
  mockStudents.push(student);
  return { ...student };
}

export async function apiUpdateStudent(payload: UpdateStudentPayload): Promise<Student> {
  await delay();
  const idx = mockStudents.findIndex((s) => s.id === payload.id);
  if (idx === -1) throw new Error('Student not found');
  mockStudents[idx] = { ...mockStudents[idx], name: payload.name, email: payload.email };
  return { ...mockStudents[idx] };
}

export async function apiDeleteStudent(id: string): Promise<void> {
  await delay();
  const idx = mockStudents.findIndex((s) => s.id === id);
  if (idx !== -1) mockStudents.splice(idx, 1);
}

// ═══════════════════════════════════════════════════════════
//  COURSES API (Admin)
// ═══════════════════════════════════════════════════════════

export async function apiGetCourses(): Promise<Course[]> {
  await delay();
  console.log('[api] GET /courses →', mockCourses.length, 'results');
  return mockCourses.map((c) => ({
    ...c,
    lessons: mockLessons.filter((l) => l.courseId === c.id).sort((a, b) => a.order - b.order),
  }));
}

export async function apiGetCourse(id: string): Promise<Course> {
  await delay();
  const c = mockCourses.find((c) => c.id === id);
  if (!c) throw new Error('Course not found');
  return {
    ...c,
    lessons: mockLessons.filter((l) => l.courseId === c.id).sort((a, b) => a.order - b.order),
  };
}

export async function apiCreateCourse(payload: CreateCoursePayload): Promise<Course> {
  await delay();
  const course: Course = {
    id: uid(),
    title: payload.title,
    description: payload.description,
    thumbnail: payload.thumbnail || '/thumbnails/default.jpg',
    lessons: [],
    createdAt: new Date().toISOString(),
  };
  mockCourses.push(course);
  return { ...course };
}

export async function apiUpdateCourse(payload: UpdateCoursePayload): Promise<Course> {
  await delay();
  const idx = mockCourses.findIndex((c) => c.id === payload.id);
  if (idx === -1) throw new Error('Course not found');
  mockCourses[idx] = {
    ...mockCourses[idx],
    title: payload.title,
    description: payload.description,
    thumbnail: payload.thumbnail || mockCourses[idx].thumbnail,
  };
  return {
    ...mockCourses[idx],
    lessons: mockLessons.filter((l) => l.courseId === payload.id),
  };
}

export async function apiDeleteCourse(id: string): Promise<void> {
  await delay();
  const idx = mockCourses.findIndex((c) => c.id === id);
  if (idx !== -1) mockCourses.splice(idx, 1);
}

// ═══════════════════════════════════════════════════════════
//  LESSONS API
// ═══════════════════════════════════════════════════════════

export async function apiCreateLesson(payload: CreateLessonPayload): Promise<Lesson> {
  await delay();
  const existing = mockLessons.filter((l) => l.courseId === payload.courseId);
  const lesson: Lesson = {
    id: uid(),
    courseId: payload.courseId,
    title: payload.title,
    description: payload.description,
    videoUrl: payload.videoUrl,
    duration: payload.duration,
    order: existing.length + 1,
  };
  mockLessons.push(lesson);
  // Also update the course's lessons array
  const course = mockCourses.find((c) => c.id === payload.courseId);
  if (course) course.lessons = mockLessons.filter((l) => l.courseId === course.id);
  return { ...lesson };
}

export async function apiUpdateLesson(payload: UpdateLessonPayload): Promise<Lesson> {
  await delay();
  const idx = mockLessons.findIndex((l) => l.id === payload.id);
  if (idx === -1) throw new Error('Lesson not found');
  mockLessons[idx] = { ...mockLessons[idx], ...payload };
  return { ...mockLessons[idx] };
}

export async function apiDeleteLesson(lessonId: string): Promise<void> {
  await delay();
  const idx = mockLessons.findIndex((l) => l.id === lessonId);
  if (idx !== -1) {
    const courseId = mockLessons[idx].courseId;
    mockLessons.splice(idx, 1);
    const course = mockCourses.find((c) => c.id === courseId);
    if (course) course.lessons = mockLessons.filter((l) => l.courseId === courseId);
  }
}

// ═══════════════════════════════════════════════════════════
//  ENROLLMENT / ASSIGNMENT API
// ═══════════════════════════════════════════════════════════

export async function apiAssignCourses(payload: AssignCoursesPayload): Promise<Student> {
  await delay();
  const student = mockStudents.find((s) => s.id === payload.studentId);
  if (!student) throw new Error('Student not found');
  const merged = new Set([...student.enrolledCourseIds, ...payload.courseIds]);
  student.enrolledCourseIds = Array.from(merged);
  return { ...student };
}

export async function apiUnassignCourse(studentId: string, courseId: string): Promise<Student> {
  await delay();
  const student = mockStudents.find((s) => s.id === studentId);
  if (!student) throw new Error('Student not found');
  student.enrolledCourseIds = student.enrolledCourseIds.filter((id) => id !== courseId);
  return { ...student };
}

// ═══════════════════════════════════════════════════════════
//  PROGRESS API (Student)
// ═══════════════════════════════════════════════════════════

export async function apiGetStudentCourses(studentId: string): Promise<Course[]> {
  await delay();
  const student = mockStudents.find((s) => s.id === studentId);
  if (!student) throw new Error('Student not found');
  return mockCourses
    .filter((c) => student.enrolledCourseIds.includes(c.id))
    .map((c) => ({
      ...c,
      lessons: mockLessons.filter((l) => l.courseId === c.id).sort((a, b) => a.order - b.order),
    }));
}

export async function apiGetVideoProgress(studentId: string): Promise<Record<string, VideoProgress>> {
  await delay();
  // Return all progress for this student (mock – we just use the global progress)
  void studentId;
  return { ...mockVideoProgress };
}

export async function apiUpdateVideoProgress(payload: UpdateProgressPayload): Promise<VideoProgress> {
  await delay();
  const isCompleted = payload.percentage >= 90;
  const progress: VideoProgress = {
    lessonId: payload.lessonId,
    courseId: payload.courseId,
    lastWatched: payload.lastWatched,
    percentage: payload.percentage,
    isCompleted,
  };
  mockVideoProgress[payload.lessonId] = progress;
  return { ...progress };
}

export async function apiGetCourseProgress(courseId: string): Promise<CourseProgressInfo> {
  await delay();
  const lessons = mockLessons.filter((l) => l.courseId === courseId);
  const completed = lessons.filter((l) => mockVideoProgress[l.id]?.isCompleted).length;
  return {
    courseId,
    completedLessons: completed,
    totalLessons: lessons.length,
    percentage: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
  };
}

// ═══════════════════════════════════════════════════════════
//  REPORTS API (Admin)
// ═══════════════════════════════════════════════════════════

export async function apiGetStudentReport(studentId: string): Promise<StudentReport> {
  await delay(600);
  const student = mockStudents.find((s) => s.id === studentId);
  if (!student) throw new Error('Student not found');

  const enrolledCourses = mockCourses.filter((c) => student.enrolledCourseIds.includes(c.id));
  let totalWatchTime = 0;
  let coursesCompleted = 0;

  const courseDetails = enrolledCourses.map((course) => {
    const lessons = mockLessons.filter((l) => l.courseId === course.id);
    const completedLessons = lessons.filter((l) => mockVideoProgress[l.id]?.isCompleted).length;
    const progress = lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0;
    if (progress === 100) coursesCompleted++;
    lessons.forEach((l) => {
      totalWatchTime += mockVideoProgress[l.id]?.lastWatched || 0;
    });
    return { course, progress, completedLessons, totalLessons: lessons.length };
  });

  return { student, coursesEnrolled: enrolledCourses.length, coursesCompleted, totalWatchTime, courseDetails };
}

export async function apiGetAllReports(): Promise<StudentReport[]> {
  await delay(600);
  const reports: StudentReport[] = [];
  for (const student of mockStudents) {
    const report = await apiGetStudentReport(student.id);
    reports.push(report);
  }
  return reports;
}

export async function apiGetCourseReport(courseId: string): Promise<CourseReport> {
  await delay(600);
  const course = mockCourses.find((c) => c.id === courseId);
  if (!course) throw new Error('Course not found');

  const enrolledStudents = mockStudents.filter((s) => s.enrolledCourseIds.includes(courseId));
  const lessons = mockLessons.filter((l) => l.courseId === courseId);

  let totalProgress = 0;
  const studentDetails = enrolledStudents.map((student) => {
    const completedLessons = lessons.filter((l) => mockVideoProgress[l.id]?.isCompleted).length;
    const progress = lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0;
    totalProgress += progress;
    return { student, progress, completedLessons };
  });

  return {
    course: { ...course, lessons },
    totalEnrolled: enrolledStudents.length,
    avgCompletion: enrolledStudents.length > 0 ? Math.round(totalProgress / enrolledStudents.length) : 0,
    studentDetails,
  };
}
