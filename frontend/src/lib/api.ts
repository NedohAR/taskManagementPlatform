const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export interface ApiError {
  error: string
}

export class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('auth_token')
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        error: 'Network error',
      }))
      throw new Error(error.error || 'Request failed')
    }

    return response.json()
  }

  async register(email: string, password: string, name: string) {
    return this.request<{
      token: string
      user: { id: string; email: string; name: string }
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    })
  }

  async login(email: string, password: string) {
    return this.request<{
      token: string
      user: { id: string; email: string; name: string }
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  }

  async getMe() {
    return this.request<{ user: { id: string; email: string; name: string } }>(
      '/auth/me'
    )
  }

  async updateProfile(data: { name?: string }) {
    return this.request<{ user: { id: string; email: string; name: string } }>(
      '/auth/profile',
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    )
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.request<{ message: string }>('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    })
  }

  async deleteAccount() {
    return this.request<{ message: string }>('/auth/account', {
      method: 'DELETE',
    })
  }

  async getTasks() {
    return this.request<any[]>('/tasks')
  }

  async createTask(task: any) {
    return this.request<any>('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    })
  }

  async updateTask(id: string, updates: any) {
    return this.request<any>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async deleteTask(id: string) {
    return this.request<{ message: string }>(`/tasks/${id}`, {
      method: 'DELETE',
    })
  }

  async getProjects() {
    return this.request<any[]>('/projects')
  }

  async createProject(project: any) {
    return this.request<any>('/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    })
  }

  async updateProject(id: string, updates: any) {
    return this.request<any>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async deleteProject(id: string) {
    return this.request<{ message: string }>(`/projects/${id}`, {
      method: 'DELETE',
    })
  }

  async getTags() {
    return this.request<any[]>('/tags')
  }

  async createTag(tag: any) {
    return this.request<any>('/tags', {
      method: 'POST',
      body: JSON.stringify(tag),
    })
  }

  async updateTag(id: string, updates: any) {
    return this.request<any>(`/tags/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async deleteTag(id: string) {
    return this.request<{ message: string }>(`/tags/${id}`, {
      method: 'DELETE',
    })
  }
}

export const api = new ApiClient()
