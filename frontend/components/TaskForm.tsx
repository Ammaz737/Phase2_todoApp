// filepath: frontend/components/TaskForm.tsx
'use client'
// Client Component - Required for: form handling, useState for input state and loading/error states

import { useState } from 'react';
import type { TaskCreate } from '@/types/task';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';

interface TaskFormProps {
  onSubmit: (data: TaskCreate) => Promise<void>;
}

export function TaskForm({ onSubmit }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [titleError, setTitleError] = useState('');
  const [descError, setDescError] = useState('');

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
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
      });

      // Clear form on success
      setTitle('');
      setDescription('');
      setTitleError('');
      setDescError('');
    } catch (err) {
      // Error handling is done in parent component with toast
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
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Task Title"
        type="text"
        value={title}
        onChange={(e) => handleTitleChange(e.target.value)}
        disabled={loading}
        error={titleError}
        helperText={!titleError ? `${title.length}/200 characters` : undefined}
        leftIcon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
          </svg>
        }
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

      <Button
        type="submit"
        variant="primary"
        size="lg"
        isLoading={loading}
        disabled={!title.trim()}
        className="w-full"
        leftIcon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        }
      >
        {loading ? 'Creating...' : 'Create Task'}
      </Button>
    </form>
  );
}
