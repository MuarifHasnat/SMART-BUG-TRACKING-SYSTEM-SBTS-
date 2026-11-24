import { api, apiUrl, getToken } from './api';

/**
 * Fetch Executive Dashboard metrics, workload distribution, recent issues, and live activity.
 */
export async function fetchDashboard(projectId) {
  if (!projectId) return null;
  return api(`/analytics/dashboard?project_id=${projectId}`);
}

/**
 * Fetch Sprint Burndown chart points (ideal vs actual remaining story points).
 */
export async function fetchBurndown(projectId) {
  if (!projectId) return null;
  return api(`/analytics/burndown?project_id=${projectId}`);
}

/**
 * Download sprint summary report PDF stream.
 */
export async function exportSprintPdf(projectId) {
  const activeId = projectId || localStorage.getItem('active_project_id') || 1;
  const token = getToken();
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(apiUrl(`/api/reports/sprint/pdf?project_id=${activeId}`), {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    throw new Error('Failed to generate PDF report');
  }

  const blob = await response.blob();
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = `sprint-summary-sbts-${new Date().toISOString().slice(0, 10)}.pdf`;
  document.body.appendChild(link);
  link.click();
  window.URL.revokeObjectURL(downloadUrl);
  document.body.removeChild(link);
}

/**
 * Download defect / issue catalog as CSV stream.
 */
export async function exportIssuesCsv(projectId) {
  const activeId = projectId || localStorage.getItem('active_project_id') || 1;
  const token = getToken();
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(apiUrl(`/api/analytics/export/issues-csv?project_id=${activeId}`), {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    throw new Error('Failed to export defect CSV data');
  }

  const blob = await response.blob();
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = `sbts-defects-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  window.URL.revokeObjectURL(downloadUrl);
  document.body.removeChild(link);
}

/**
 * Download team workload distribution as CSV stream.
 */
export async function exportWorkloadCsv(projectId = 1) {
  const token = getToken();
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(apiUrl(`/api/analytics/export/workload-csv?project_id=${projectId}`), {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    throw new Error('Failed to export team workload CSV data');
  }

  const blob = await response.blob();
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = `sbts-workload-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  window.URL.revokeObjectURL(downloadUrl);
  document.body.removeChild(link);
}

/**
 * Fetch real-time DevOps system diagnostics & Supabase cloud metrics.
 */
export async function fetchSystemHealth() {
  return api('/analytics/system-health');
}

/**
 * Fetch all workspace users for admin management.
 */
export async function fetchAdminUsers() {
  return api('/admin/users');
}

/**
 * Update user role.
 */
export async function updateUserRole(userId, role) {
  return api(`/admin/users/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

/**
 * Delete a user from workspace.
 */
export async function deleteUser(userId) {
  return api(`/admin/users/${userId}`, {
    method: 'DELETE',
  });
}
