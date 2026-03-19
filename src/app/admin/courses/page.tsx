'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCourses, createCourse, updateCourse, deleteCourse } from '@/store/slices/coursesSlice';
import { addNotification } from '@/store/slices/uiSlice';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import SearchInput from '@/components/common/SearchInput';
import Modal from '@/components/common/Modal';
import Link from 'next/link';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiPlay } from 'react-icons/fi';

export default function CoursesPage() {
  const dispatch = useAppDispatch();
  const { courses, loading } = useAppSelector((s) => s.courses);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');

  useEffect(() => {
    console.log('[CoursesPage] loading courses');
    dispatch(fetchCourses());
  }, [dispatch]);

  const handleSearch = useCallback((val: string) => setSearch(val), []);

  const filtered = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingId(null);
    setFormTitle('');
    setFormDesc('');
    setModalOpen(true);
  };

  const openEdit = (c: typeof courses[0]) => {
    setEditingId(c.id);
    setFormTitle(c.title);
    setFormDesc(c.description);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await dispatch(updateCourse({ id: editingId, title: formTitle, description: formDesc }));
      dispatch(addNotification({ message: 'Course updated', type: 'success' }));
    } else {
      await dispatch(createCourse({ title: formTitle, description: formDesc }));
      console.log('[CoursesPage] course created:', formTitle);
      dispatch(addNotification({ message: 'Course created', type: 'success' }));
    }
    setModalOpen(false);
  };

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Delete course "${title}"?`)) {
      await dispatch(deleteCourse(id));
      dispatch(addNotification({ message: 'Course deleted', type: 'info' }));
    }
  };

  if (loading && courses.length === 0) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Courses</h1>
          <p className="text-muted text-sm mt-1">{courses.length} total courses</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-medium rounded-xl transition-colors shadow-lg shadow-primary/25"
        >
          <FiPlus className="w-4 h-4" /> Add Course
        </button>
      </div>

      <div className="max-w-sm">
        <SearchInput placeholder="Search courses..." onSearch={handleSearch} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((course) => (
          <div key={course.id} className="group bg-surface border border-border rounded-2xl overflow-hidden hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all">
            {/* Thumbnail area */}
            <div className="h-36 bg-gradient-to-br from-card to-card-hover flex items-center justify-center relative">
              <FiPlay className="w-10 h-10 text-primary/50 group-hover:text-primary transition-colors" />
              <div className="absolute top-3 right-3 px-2 py-0.5 bg-black/30 backdrop-blur-sm rounded-full text-xs text-white">
                {course.lessons.length} lessons
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">{course.title}</h3>
              <p className="text-sm text-muted line-clamp-2 mb-4">{course.description}</p>
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/courses/${course.id}`}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
                >
                  <FiEye className="w-3.5 h-3.5" /> View
                </Link>
                <button
                  onClick={() => openEdit(course)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent/10 text-muted hover:text-accent transition-colors"
                >
                  <FiEdit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(course.id, course.title)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-danger/10 text-muted hover:text-danger transition-colors"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-muted text-sm col-span-full text-center py-12">No courses found</p>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Course' : 'Create Course'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Course Title</label>
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-input-bg border border-input-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
              placeholder="e.g., Introduction to Python"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              required
              rows={3}
              className="w-full px-4 py-2.5 bg-input-bg border border-input-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-none"
              placeholder="Describe the course..."
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2.5 border border-border rounded-xl text-sm font-medium hover:bg-surface-hover transition-colors">Cancel</button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-medium transition-colors">{editingId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
