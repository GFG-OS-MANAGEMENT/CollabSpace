/* eslint-disable no-unused-vars */
import { apiRequest } from './api.js';

export async function createJoinRequest(projectId, payload) {
  // TODO: POST join request for a project
}

export async function listProjectRequests(projectId) {
  // TODO: GET incoming join requests for a project (owner view)
}

export async function updateJoinRequestStatus(requestId, status) {
  // TODO: PATCH/PUT join request status (e.g., accept/reject)
}