// filepath: frontend/app/dashboard/page.tsx
'use client'
// Award-winning dashboard with glass morphi

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/components/ui/ToastContainer';
import type { AuthUser } from '@/lib/auth';
import type { Task, TaskCreate, TaskUpdate } from '@/types/task';

export default function DashboardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const initDashboard = async () => {
      try {
        const currentUser = await authClient.getCurrentUser();
        if (!currentUser) {
          router.push('/login');
          return;
        }
        setUser(currentUser);

        const response = await apiClient.getTasks(currentUser.id);
        setTasks(response.tasks);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Failed to load dashboard',
          'error'
        );
      } finally {
        setLoading(false);
      }
    };

    initDashboard();
  }, [router, showToast]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K to open create modal
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCreateModal(true);
      }
      // Escape to close modal
      if (e.key === 'Escape' && showCreateModal) {
        setShowCreateModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCreateModal]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTaskTitle.trim()) return;

    setIsCreating(true);
    try {
      const newTask = await apiClient.createTask(user.id, {
        title: newTaskTitle.trim(),
        description: newTaskDesc.trim() || undefined,
      });
      setTasks((prev) => [newTask, ...prev]);
      showToast('Task created successfully!', 'success');
      setNewTaskTitle('');
      setNewTaskDesc('');
      setShowCreateModal(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to create task',
        'error'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleComplete = async (taskId: string) => {
    if (!user) return;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, is_completed: !task.is_completed } : task
      )
    );

    try {
      const updatedTask = await apiClient.toggleComplete(user.id, taskId);
      setTasks((prev) =>
        prev.map((task) => (task.id === taskId ? updatedTask : task))
      );
      showToast(
        updatedTask.is_completed ? 'Task completed!' : 'Task marked as pending',
        'success'
      );
    } catch (err) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, is_completed: !task.is_completed } : task
        )
      );
      showToast(
        err instanceof Error ? err.message : 'Failed to update task',
        'error'
      );
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!user) return;

    const taskToDelete = tasks.find((t) => t.id === taskId);
    setTasks((prev) => prev.filter((task) => task.id !== taskId));

    try {
      await apiClient.deleteTask(user.id, taskId);
      showToast('Task deleted successfully!', 'success');
    } catch (err) {
      if (taskToDelete) {
        setTasks((prev) => [...prev, taskToDelete].sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ));
      }
      showToast(
        err instanceof Error ? err.message : 'Failed to delete task',
        'error'
      );
    }
  };

  const handleLogout = () => {
    authClient.logout();
    showToast('Logged out successfully', 'info');
    router.push('/login');
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--background)' }}>
        <div className="text-center">
          <svg className="animate-spin h-8 w-8 mx-auto mb-4" style={{ color: 'var(--primary)' }} fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>Loading...</p>
        </div>
      </div>
    );
  }

  const completedTasks = tasks.filter((t) => t.is_completed).length;
  const pendingTasks = tasks.filter((t) => !t.is_completed).length;
  const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  return (
    <div className="min-h-screen flex grid-pattern radial-gradient-bg">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`w-64 border-r flex-shrink-0 fixed lg:static inset-y-0 left-0 z-50 transform transition-transform duration-200 lg:transform-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{ borderColor: 'var(--border)', background: 'var(--background)' }}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--primary)' }}>
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-lg font-semibold" style={{ color: 'var(--foreground)' }}>Todoly</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <div className="space-y-1">
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors" style={{ background: 'var(--background-hover)', color: 'var(--foreground)' }}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                All Tasks
              </button>
            </div>
          </nav>

          {/* User menu */}
          <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold" style={{ background: 'var(--primary)', color: 'white' }}>
                {user.email[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--foreground)' }}>{user.email}</p>
                <p className="text-xs" style={{ color: 'var(--foreground-subtle)' }}>Premium</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="btn-secondary w-full text-sm"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
          {/* Mobile header with menu button */}
          <div className="flex items-center justify-between mb-8 lg:block">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold mb-1" style={{ color: 'var(--foreground)' }}>Tasks</h1>
              <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>Manage your tasks efficiently</p>
            </div>
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg"
              style={{ background: 'var(--background-elevated)', border: '1px solid var(--border)' }}
            >
              <svg className="w-5 h-5" style={{ color: 'var(--foreground)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div className="card top-border-gradient p-4 hover-lift">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>Total</span>
                <svg className="w-4 h-4" style={{ color: 'var(--foreground-subtle)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-2xl font-bold" style={{ color: 'var(--foreground)' }}>{tasks.length}</p>
            </div>

            <div className="card top-border-gradient p-4 hover-lift">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>Completed</span>
                <svg className="w-4 h-4" style={{ color: 'var(--success)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-2xl font-bold" style={{ color: 'var(--foreground)' }}>{completedTasks}</p>
            </div>

            <div className="card top-border-gradient p-4 hover-lift">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>Pending</span>
                <svg className="w-4 h-4" style={{ color: 'var(--warning)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-2xl font-bold" style={{ color: 'var(--foreground)' }}>{pendingTasks}</p>
            </div>

            <div className="card top-border-gradient p-4 hover-lift">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>Progress</span>
                <svg className="w-4 h-4" style={{ color: 'var(--primary)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <p className="text-2xl font-bold" style={{ color: 'var(--foreground)' }}>{completionRate}%</p>
            </div>
          </div>

          {/* Create task button */}
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-gradient flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-white font-medium text-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Task
            </button>
            <div className="hidden sm:flex items-center gap-1.5 text-xs" style={{ color: 'var(--foreground-subtle)' }}>
              <kbd className="px-2 py-1 rounded font-mono" style={{ background: 'var(--background-elevated)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>⌘</kbd>
              <kbd className="px-2 py-1 rounded font-mono" style={{ background: 'var(--background-elevated)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>K</kbd>
            </div>
          </div>

          {/* Task list */}
          <div className="glass-card">
            {tasks.length === 0 ? (
              <div className="p-12 text-center">
                <svg className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--foreground-subtle)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 className="text-sm font-medium mb-1" style={{ color: 'var(--foreground)' }}>No tasks yet</h3>
                <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>Create your first task to get started</p>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: 'rgba(255, 255, 255, 0.05)' }}>
                {tasks.map((task) => (
                  <div key={task.id} className="p-3 sm:p-4 flex items-start gap-3 sm:gap-4 group transition-all duration-200" style={{ transition: 'background 0.2s' }} onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                    e.currentTarget.style.borderLeft = '2px solid rgba(102, 126, 234, 0.5)';
                    e.currentTarget.style.paddingLeft = 'calc(0.75rem - 2px)';
                  }} onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.borderLeft = 'none';
                    e.currentTarget.style.paddingLeft = '0.75rem';
                  }}>
                    <input
                      type="checkbox"
                      checked={task.is_completed}
                      onChange={() => handleToggleComplete(task.id)}
                      className="custom-checkbox mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className={`text-sm font-medium mb-1 break-words transition-all ${task.is_completed ? 'line-through' : ''}`} style={{ color: task.is_completed ? 'var(--foreground-subtle)' : 'var(--foreground)' }}>
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className="text-sm break-words" style={{ color: 'var(--foreground-muted)' }}>{task.description}</p>
                      )}
                      <div className="flex items-center gap-3 sm:gap-4 mt-2 flex-wrap">
                        <span className="text-xs" style={{ color: 'var(--foreground-subtle)' }}>
                          {new Date(task.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        {task.is_completed && (
                          <span className="badge badge-success">Completed</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-2 rounded-lg opacity-0 group-hover:opacity-100 sm:opacity-0 transition-all flex-shrink-0"
                      style={{ color: 'var(--foreground-subtle)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--danger-bg)';
                        e.currentTarget.style.color = 'var(--danger)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = 'var(--foreground-subtle)';
                      }}
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Create task modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)' }} onClick={() => setShowCreateModal(false)}>
          <div className="glass-card p-6 w-full max-w-md animate-fadeIn" style={{ boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6)' }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold" style={{ color: 'var(--foreground)' }}>Create New Task</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg transition-all"
                style={{ color: 'var(--foreground-subtle)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                  e.currentTarget.style.color = 'var(--foreground)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--foreground-subtle)';
                }}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                  Title
                </label>
                <input
                  id="title"
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="What needs to be done?"
                  required
                  disabled={isCreating}
                  className="input w-full"
                  style={{ 
                    background: 'rgba(255, 255, 255, 0.05)', 
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: 'var(--foreground)'
                  }}
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                  Description (optional)
                </label>
                <textarea
                  id="description"
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Add more details..."
                  rows={3}
                  disabled={isCreating}
                  className="input w-full resize-none"
                  style={{ 
                    background: 'rgba(255, 255, 255, 0.05)', 
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: 'var(--foreground)'
                  }}
                />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={isCreating}
                  className="btn-secondary px-4 py-2 rounded-lg text-sm font-medium transition-all"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: 'var(--foreground)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || !newTaskTitle.trim()}
                  className="btn-gradient px-4 py-2 rounded-lg text-white text-sm font-medium"
                >
                  {isCreating ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Creating...
                    </span>
                  ) : (
                    'Create Task'
                  )}
                </button>
              </div>
              <p className="text-xs text-center pt-2" style={{ color: 'var(--foreground-subtle)' }}>
                Press <kbd className="px-1.5 py-0.5 rounded text-xs font-mono" style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>Esc</kbd> to cancel
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
