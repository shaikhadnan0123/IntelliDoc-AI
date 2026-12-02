/**
 * IntelliDoc AI - Frontend API Service Wrapper
 * Clean client-side service layer interacting with FastAPI backend (http://localhost:8000).
 * Does NOT modify backend code or directory.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const TOKEN_KEY = 'intellidoc_jwt_token';

/**
 * JWT Token Helpers
 */
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function getAuthHeaders(extraHeaders = {}) {
  const token = getToken();
  const headers = { ...extraHeaders };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Health Check - Verify FastAPI Server Connectivity
 */
export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/`);
    if (!response.ok) throw new Error('API server unreachable');
    return await response.json();
  } catch (error) {
    console.warn('Backend connection check warning:', error.message);
    return null;
  }
}

/**
 * User Registration
 * @param {string} email
 * @param {string} password
 */
export async function registerUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: email.trim(), password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Registration failed. Please check credentials or duplicate email.');
  }

  return await response.json();
}

/**
 * User Login (OAuth2 Password flow expects URLSearchParams form data)
 * @param {string} email
 * @param {string} password
 */
export async function loginUser(email, password) {
  const formData = new URLSearchParams();
  formData.append('username', email.trim());
  formData.append('password', password);

  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Invalid email or password.');
  }

  const data = await response.json();
  if (data.access_token) {
    setToken(data.access_token);
  }
  return data;
}

/**
 * Fetch Current Authenticated User Profile
 */
export async function getCurrentUser() {
  const token = getToken();
  if (!token) return null;

  try {
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        removeToken();
      }
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

/**
 * Verify Admin Authorization Endpoint
 */
export async function testAdminAccess() {
  const response = await fetch(`${API_BASE_URL}/test-admin`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Admin verification failed.');
  }

  return await response.json();
}

/**
 * Logout User
 */
export function logoutUser() {
  removeToken();
}

/**
 * Fetch List of Indexed Documents
 */
export async function fetchDocuments() {
  const token = getToken();
  if (!token) return [];

  try {
    const response = await fetch(`${API_BASE_URL}/documents`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      if (response.status === 401) {
        return [];
      }
      throw new Error(`Failed to fetch documents: ${response.statusText}`);
    }
    const data = await response.json();
    return data.documents || [];
  } catch (error) {
    console.error('Error fetching documents:', error);
    throw error;
  }
}

/**
 * Upload PDF File (Standard Fetch wrapper)
 * @param {File} file - PDF file to upload
 */
export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Upload failed. Duplicate file or file format issue.');
  }

  return await response.json();
}

/**
 * Upload PDF File with live byte-level transfer progress & ingestion stage callbacks
 * Stages: 'upload' -> 'chunking' -> 'embedding' -> 'indexed'
 * @param {File} file
 * @param {Object} callbacks
 * @param {(pct: number) => void} [callbacks.onProgress]
 * @param {(stage: string) => void} [callbacks.onStageChange]
 */
export function uploadDocumentWithProgress(file, { onProgress, onStageChange } = {}) {
  return new Promise((resolve, reject) => {
    const token = getToken();
    if (!token) {
      reject(new Error('Please sign in first to upload and index PDFs.'));
      return;
    }

    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);

    let chunkingTimer = null;

    const cleanupTimers = () => {
      if (chunkingTimer) {
        clearTimeout(chunkingTimer);
        chunkingTimer = null;
      }
    };

    if (onStageChange) onStageChange('upload');
    if (onProgress) onProgress(0);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.upload.onload = () => {
      if (onProgress) onProgress(100);
      if (onStageChange) onStageChange('chunking');

      // Backend executes chunk_pdf (500/50) then SentenceTransformer embeddings synchronously inside POST /upload
      chunkingTimer = setTimeout(() => {
        if (xhr.readyState !== XMLHttpRequest.DONE && onStageChange) {
          onStageChange('embedding');
        }
      }, 650);
    };

    xhr.onload = () => {
      cleanupTimers();
      let data = {};
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : {};
      } catch {
        data = {};
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        if (onStageChange) onStageChange('indexed');
        resolve(data);
        return;
      }

      if (xhr.status === 401) {
        reject(new Error(data.detail || 'Session expired or not signed in. Please sign in to upload PDFs.'));
        return;
      }

      reject(new Error(data.detail || `Upload failed (${xhr.status}).`));
    };

    xhr.onerror = () => {
      cleanupTimers();
      reject(new Error(`Unable to reach FastAPI server at ${API_BASE_URL}.`));
    };

    xhr.open('POST', `${API_BASE_URL}/upload`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.send(formData);
  });
}

/**
 * Delete Indexed Document (Admin / Management)
 * @param {string} filename - Filename to remove from DB and Chroma
 */
export async function deleteDocument(filename) {
  const headers = getAuthHeaders();

  let response = await fetch(`${API_BASE_URL}/documents/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
    headers,
  });

  if (!response.ok && (response.status === 404 || response.status === 405)) {
    response = await fetch(`${API_BASE_URL}/documents?filename=${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers,
    });
  }

  if (!response.ok && (response.status === 404 || response.status === 405)) {
    response = await fetch(`${API_BASE_URL}/delete/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers,
    });
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 404 || response.status === 405) {
      throw new Error('Document deletion endpoint is not exposed on the backend API yet.');
    }
    throw new Error(errorData.detail || `Failed to delete document "${filename}". Admin rights required.`);
  }

  return await response.json();
}

/**
 * Ask Question (RAG Retrieval + LLM Answer + Evaluation)
 * @param {Object} params
 * @param {string} params.question - User question
 * @param {string|null} params.filename - Filter by filename
 * @param {Array} params.history - Array of previous messages [{role, content}]
 */
export async function askQuestion({ question, filename = null, history = [] }) {
  const payload = {
    question: question.trim(),
    filename: filename && filename !== 'ALL' ? filename : null,
    history: history.map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content,
    })),
  };

  const response = await fetch(`${API_BASE_URL}/ask`, {
    method: 'POST',
    headers: getAuthHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 401) {
      throw new Error('Please sign in to query your indexed documents.');
    }
    throw new Error(errorData.detail || 'Failed to process question. Please try again.');
  }

  return await response.json();
}
