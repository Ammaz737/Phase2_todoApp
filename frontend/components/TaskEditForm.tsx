// filepath: frontend/components/TaskEditForm.tsx
'use client'
// Client Component - Required for: form handling with useState

import { useState, useEffect, useRef } from 'react';
import type { Task, TaskUpdate } from '@/types/task';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';

interface TaskEditFormProps {
  task: Task;
  onSave: (data: TaskUpdate) => Promise<void>;
  onCancel: () => void;
}

export function TaskEditForm({ task, onSave, onCancel }: TaskEditFormProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [loading, setLoading] = useState(false);
  const [titleError, setTitleError] = useState('');
  const [descError, setDescError] = useState('');
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Auto-focus title input on mount
  useEffect(() => {
    if (titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, []);

  // Handle ESC key to cancel
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [loading, onCancel]);

  const validateForm = (): boolean => {
    let isValid = true;
    setTitleError('');
    setDescError('');

    if (!title.trim()) {
      setTitleError('Title is required');
      isValid = false;
    } else if (title.trim().length < 3) {
      setTitleError('Title must be at least 3 characters');
      isValid = false;
    } else if (title.trim().length > 200) {
      setTitleError('Title must not exceed 200 characters');
      isValid = false;
    }

    if (description.trim() && description.trim().length > 1000) {
      setDescError('Description must not exceed 1000 characters');
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Only send changed fields
      const updates: TaskUpdate = {};
      if (title.trim() !== task.title) {
        updates.title = title.trim();
      }
      if (description.trim() !== (task.description || '')) {
        updates.description = description.trim() || undefined;
      }

      // Only call API if there are changes
      if (Object.keys(updates).length > 0) {
        await onSave(updates);
      } else {
        onCancel();
      }
    } catch (err) {
      // Error handling done in parent
    } finally {
      setLoading(false);
    }
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (titleError) setTitleError('');
  };

  const handleDescChange = (value: string) => {
    setDescription(value);
    if (descError) setDescError('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Edit Task
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Press ESC to cancel
        </p>
      </div>

      <Input
        ref={titleInputRef}
        label="Task Title"
        type="text"
        value={title}
        onChange={(e) => handleTitleChange(e.target.value)}
        disabled={loading}
        error={titleError}
        helperText={!titleError ? `${title.length}/200 characters` : undefined}
      />

      <Textarea
        label="Description (optional)"
        value={description}
        onChange={(e) => handleDescChange(e.target.value)}
        disabled={loading}
        error={descError}
        helperText={!descError ? `${description.length}/1000 characters` : undefined}
        autoGrow
        maxRows={6}
      />

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={loading}
          disabled={!title.trim()}
          className="flex-1"
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}
