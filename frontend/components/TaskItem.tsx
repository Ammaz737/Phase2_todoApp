// filepath: frontend/components/TaskItem.tsx
'use client'
// Client Component - Required for: onClick handlers, useState for edit mode, Framer Motion animations

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Task, TaskUpdate } from '@/types/task';
import { TaskEditForm } from './TaskEditForm';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

interface TaskItemProps {
  task: Task;
  onUpdate?: (taskId: string, data: TaskUpdate) => Promise<void>;
  onToggleComplete?: (taskId: string) => Promise<void>;
  onDelete?: (taskId: string) => Promise<void>;
}

const item = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 300,
      damping: 24,
    },
  },
  exit: {
    opacity: 0,
    x: -100,
    scale: 0.9,
    transition: { duration: 0.2 },
  },
};

export function TaskItem({ task, onUpdate, onToggleComplete, onDelete }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleToggle = async () => {
    if (onToggleComplete && !isToggling) {
      setIsToggling(true);
      try {
        await onToggleComplete(task.id);
      } catch (error) {
        console.error('Failed to toggle task:', error);
      } finally {
        setIsToggling(false);
      }
    }
  };

  const handleSaveEdit = async (data: TaskUpdate) => {
    if (onUpdate) {
      try {
        await onUpdate(task.id, data);
        setIsEditing(false);
      } catch (error) {
        console.error('Failed to update task:', error);
        // Keep editing mode open on error
      }
    }
  };

  const handleDelete = async () => {
    if (onDelete) {
      setIsDeleting(true);
      try {
        await onDelete(task.id);
      } catch (error) {
        console.error('Failed to delete task:', error);
        setIsDeleting(false);
        setShowDeleteModal(false);
      }
    }
  };

  // Edit mode view
  if (isEditing) {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="rounded-xl border-2 border-blue-300 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-900/20 p-5"
      >
        <TaskEditForm
          task={task}
          onSave={handleSaveEdit}
          onCancel={() => setIsEditing(false)}
        />
      </motion.div>
    );
  }

  // Display mode view
  return (
    <>
      <motion.div
        layout
        variants={item}
        whileHover={{ scale: 1.01, y: -2 }}
        className={`group relative overflow-hidden rounded-xl border transition-all duration-200 ${
          task.is_completed
            ? 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm hover:shadow-md'
        } ${(isToggling || isDeleting) ? 'opacity-60 pointer-events-none' : ''}`}
      >
        {/* Gradient accent bar */}
        <div className={`absolute left-0 top-0 bottom-0 w-1 transition-all ${
          task.is_completed
            ? 'bg-gradient-to-b from-green-400 to-emerald-500'
            : 'bg-gradient-to-b from-blue-400 to-purple-500'
        }`}></div>

        <div className="flex items-start gap-4 p-5 pl-6">
          {/* Checkbox */}
          <div className="relative flex-shrink-0 mt-1">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <input
                type="checkbox"
                checked={task.is_completed}
                onChange={handleToggle}
                disabled={isToggling}
                className="peer h-6 w-6 rounded-lg border-2 border-slate-300 dark:border-slate-600 text-blue-600 cursor-pointer transition-all focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 checked:border-green-500 checked:bg-green-500"
                aria-label={`Mark "${task.title}" as ${task.is_completed ? 'incomplete' : 'complete'}`}
              />
            </motion.div>
            {isToggling && (
              <div className="absolute inset-0 flex items-center justify-center">
                <svg
                  className="animate-spin h-5 w-5 text-blue-600"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Task content */}
          <div className="flex-1 min-w-0">
            <h3
              className={`text-base font-semibold mb-1 transition-all ${
                task.is_completed
                  ? 'text-slate-400 dark:text-slate-500 line-through'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {task.title}
            </h3>

            {task.description && (
              <p
                className={`text-sm whitespace-pre-wrap break-words transition-all ${
                  task.is_completed
                    ? 'text-slate-400 dark:text-slate-500'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {task.description}
              </p>
            )}

            <div className="mt-3 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {new Date(task.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>

              {task.is_completed && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-1 rounded-full bg-green-100 dark:bg-green-900/30 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:text-green-400"
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Completed
                </motion.span>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex-shrink-0 flex items-start gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {/* Edit button */}
            {onUpdate && !task.is_completed && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsEditing(true)}
                disabled={isToggling || isDeleting}
                className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Edit task"
                title="Edit task"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </motion.button>
            )}

            {/* Delete button */}
            {onDelete && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowDeleteModal(true)}
                disabled={isToggling || isDeleting}
                className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Delete task"
                title="Delete task"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Task"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-400">
            Are you sure you want to delete <span className="font-semibold text-slate-900 dark:text-slate-100">"{task.title}"</span>? This action cannot be undone.
          </p>

          <div className="flex gap-3 justify-end">
            <Button
              variant="secondary"
              onClick={() => setShowDeleteModal(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              isLoading={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete Task'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
