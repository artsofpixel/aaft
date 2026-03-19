/**
 * AdminCourseCard — admin-specific course card with edit/delete actions.
 * Extracted from the admin courses page so it stays focused on layout.
 */
'use client';

import { memo } from 'react';
import Link from 'next/link';
import type { Course } from '@/types';
import { FiPlay, FiEye, FiEdit2, FiTrash2 } from 'react-icons/fi';

interface Props {
  course: Course;
  onEdit: (course: Course) => void;
  onDelete: (id: string, title: string) => void;
}

function AdminCourseCard({ course, onEdit, onDelete }: Props) {
  return (
    <div className="group bg-surface border border-border rounded-2xl overflow-hidden hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all">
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
            onClick={() => onEdit(course)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent/10 text-muted hover:text-accent transition-colors"
            aria-label={`Edit ${course.title}`}
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(course.id, course.title)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-danger/10 text-muted hover:text-danger transition-colors"
            aria-label={`Delete ${course.title}`}
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(AdminCourseCard);
