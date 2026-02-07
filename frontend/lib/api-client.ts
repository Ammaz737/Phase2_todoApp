// filepath: frontend/lib/api-client.ts
// API client for backend communication with JWT authentication

import { authClient } from './auth';
import type { Task, TaskListResponse, TaskCreate, TaskUpdate } from '@/types/task';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
const API_BASE = `${BACKEND_URL}/api/v1`;

// Enhanced API error type
export class APIError extends Error {
  constructor(
    message: string,
    public status: number,
    public statusText: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

class APIClient {
  private getAuthHeaders(): HeadersInit {
    const token = authClient.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      // Parse error response with fallback
      const error = await response.json().catch(() => ({
        detail: 'Request failed',
        message: 'An unexpected error occurred'
      }));

      // Extract meaningful error message
      let errorMessage = 'An error occurred';

      if (error.detail) {
        // Handle different error formats
        if (typeof error.detail === 'string') {
          errorMessage = error.detail;
        } else if (Array.isArray(error.detail)) {
          // Pydantic validation errors (422)
          errorMessage = error.detail
            .map((err: any) => err.msg || JSON.stringify(err))
            .join(', ');
        } else if (typeof error.detail === 'object') {
          errorMessage = JSON.stringify(error.detail);
        }
      } else if (error.message) {
        errorMessage = error.message;
      }

      // Create error with status code and message
      const err = new APIError(errorMessage, response.status, response.statusText);
      throw err;
    }
    return response.json();
  }

  // Create new task
  async createTask(userId: string, data: TaskCreate): Promise<Task> {
    const response = await fetch(`${API_BASE}/users/${userId}/tasks`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Task>(response);
  }

  // Get all tasks for user
  async getTasks(userId: string): Promise<TaskListResponse> {
    const response = await fetch(`${API_BASE}/users/${userId}/tasks`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<TaskListResponse>(response);
  }

  // Get single task
  async getTask(userId: string, taskId: string): Promise<Task> {
    const response = await fetch(`${API_BASE}/users/${userId}/tasks/${taskId}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<Task>(response);
  }

  // Update task
  async updateTask(userId: string, taskId: string, data: TaskUpdate): Promise<Task> {
    const response = await fetch(`${API_BASE}/users/${userId}/tasks/${taskId}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Task>(response);
  }

  // Toggle task completion (PATCH endpoint)
  async toggleComplete(userId: string, taskId: string): Promise<Task> {
    const response = await fetch(`${API_BASE}/users/${userId}/tasks/${taskId}/complete`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<Task>(response);
  }

  // Delete task
  async deleteTask(userId: string, taskId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/users/${userId}/tasks/${taskId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });

    // 204 No Content returns empty body
    if (response.status === 204) {
      return;
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: 'Failed to delete task'
      }));
      const errorMessage = error.detail || 'Failed to delete task';
      throw new APIError(errorMessage, response.status, response.statusText);
    }
  }
}

export const apiClient = new APIClient();
