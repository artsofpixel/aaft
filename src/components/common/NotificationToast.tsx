'use client';

import { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { removeNotification } from '@/store/slices/uiSlice';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

export default function NotificationToast() {
  const notifications = useAppSelector((s) => s.ui.notifications);
  const dispatch = useAppDispatch();

  useEffect(() => {
    notifications.forEach((n) => {
      const timer = setTimeout(() => dispatch(removeNotification(n.id)), 4000);
      return () => clearTimeout(timer);
    });
  }, [notifications, dispatch]);

  if (notifications.length === 0) return null;

  const iconMap = {
    success: <FiCheckCircle className="w-5 h-5 text-success" />,
    error: <FiAlertCircle className="w-5 h-5 text-danger" />,
    info: <FiInfo className="w-5 h-5 text-accent" />,
  };

  const borderMap = {
    success: 'border-success/30',
    error: 'border-danger/30',
    info: 'border-accent/30',
  };

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
      {notifications.slice(-3).map((n) => (
        <div
          key={n.id}
          className={`flex items-center gap-3 px-4 py-3 bg-surface border ${borderMap[n.type]} rounded-xl shadow-lg animate-slideInRight`}
        >
          {iconMap[n.type]}
          <p className="text-sm flex-1">{n.message}</p>
          <button onClick={() => dispatch(removeNotification(n.id))} className="text-muted hover:text-foreground">
            <FiX className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
