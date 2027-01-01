/* eslint-disable no-unused-vars */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * Shared HTTP wrapper for communicating with the CollabSpace backend.
 */
export async function apiRequest(endpoint, options = {}) {
  // TODO: Build full URL using API_BASE_URL + endpoint
  // TODO: Attach JSON headers, credentials, and Authorization Bearer token when available
  // TODO: Handle 401 responses (e.g., attempt token refresh once, then retry or log out)
  // TODO: Parse JSON response and throw normalized error on non-2xx status
  throw new Error('TODO: Implement apiRequest');
}