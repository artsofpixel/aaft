'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCourse, addLesson, editLesson, removeLesson } from '@/store/slices/coursesSlice';
import { addNotification } from '@/store/slices/uiSlice';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal from '@/components/common/Modal';
import { formatDuration } from '@/utils';
import { FiArrowLeft, FiPlus, FiEdit2, FiTrash2, FiPlay, FiClock } from 'react-icons/fi';
import type { Lesson } from '@/types';

// NOTE: formatDuration is now imported from @/utils

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { selectedCourse: course, loading } = useAppSelector((s) => s.courses);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [duration, setDuration] = useState(600);

  useEffect(() => {
    if (id) {
      console.log('[CourseDetail] loading course:', id);
      dispatch(fetchCourse(id));
    }
  }, [id, dispatch]);

  const openAddLesson = () => {
    setEditingLessonId(null);
    setTitle('');
    setDesc('');
    setVideoUrl('');
    setDuration(600);
    setModalOpen(true);
  };

  const openEditLesson = (l: Lesson) => {
    setEditingLessonId(l.id);
    setTitle(l.title);
    setDesc(l.description);
    setVideoUrl(l.videoUrl);
    setDuration(l.duration);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;
    if (editingLessonId) {
      await dispatch(editLesson({ id: editingLessonId, courseId: course.id, title, description: desc, videoUrl, duration }));
      dispatch(addNotification({ message: 'Lesson updated', type: 'success' }));
    } else {
      await dispatch(addLesson({ courseId: course.id, title, description: desc, videoUrl, duration }));
      dispatch(addNotification({ message: 'Lesson added', type: 'success' }));
    }
    setModalOpen(false);
    dispatch(fetchCourse(course.id));
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!course) return;
    if (confirm('Delete this lesson?')) {
      await dispatch(removeLesson({ lessonId, courseId: course.id }));
      dispatch(addNotification({ message: 'Lesson deleted', type: 'info' }));
    }
  };

  if (loading || !course) return <LoadingSpinner fullScreen />;

  const totalDuration = course.lessons.reduce((a, l) => a + l.duration, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-muted hover:text-foreground text-sm transition-colors">
        <FiArrowLeft className="w-4 h-4" /> Back to Courses
      </button>

      <div className="bg-surface border border-border rounded-2xl p-6">
        <h1 className="text-xl font-bold mb-2">{course.title}</h1>
        <p className="text-sm text-muted mb-3">{course.description}</p>
        <div className="flex items-center gap-4 text-xs text-muted">
          <span className="flex items-center gap-1"><FiPlay className="w-3.5 h-3.5" /> {course.lessons.length} lessons</span>
          <span className="flex items-center gap-1"><FiClock className="w-3.5 h-3.5" /> {formatDuration(totalDuration)} total</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Lessons</h2>
        <button
          onClick={openAddLesson}
          className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white text-sm font-medium rounded-xl transition-colors"
        >
          <FiPlus className="w-4 h-4" /> Add Lesson
        </button>
      </div>

      <div className="space-y-3">
        {[...course.lessons].sort((a, b) => a.order - b.order).map((lesson, idx) => (
          <div key={lesson.id} className="flex items-center gap-4 p-4 bg-surface border border-border rounded-xl hover:border-primary/30 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-sm font-bold text-primary shrink-0">
              {idx + 1}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm">{lesson.title}</h4>
              <p className="text-xs text-muted truncate">{lesson.description}</p>
            </div>
            <span className="text-xs text-muted whitespace-nowrap flex items-center gap-1">
              <FiClock className="w-3 h-3" /> {formatDuration(lesson.duration)}
            </span>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => openEditLesson(lesson)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-accent/10 text-muted hover:text-accent transition-colors">
                <FiEdit2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => handleDeleteLesson(lesson.id)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-danger/10 text-muted hover:text-danger transition-colors">
                <FiTrash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        {course.lessons.length === 0 && (
          <p className="text-muted text-sm text-center py-8">No lessons yet. Click "Add Lesson" to start.</p>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingLessonId ? 'Edit Lesson' : 'Add Lesson'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Lesson Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-4 py-2.5 bg-input-bg border border-input-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all" placeholder="Introduction to..." />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} required rows={2} className="w-full px-4 py-2.5 bg-input-bg border border-input-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-none" placeholder="What this lesson covers..." />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">YouTube Video ID</label>
            <input type="text" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} required className="w-full px-4 py-2.5 bg-input-bg border border-input-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all" placeholder="e.g., dQw4w9WgXcQ" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Duration (seconds)</label>
            <input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} required min={1} className="w-full px-4 py-2.5 bg-input-bg border border-input-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2.5 border border-border rounded-xl text-sm font-medium hover:bg-surface-hover transition-colors">Cancel</button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-medium transition-colors">{editingLessonId ? 'Update' : 'Add'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
