// src/api/trackerApi.js

import axios from 'axios';

/**
 * Axios client for the backend API.
 */
const apiClient = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/* =======================
   Tracker (Test Sessions)
   ======================= */

/**
 * Get all trackers
 * @returns {Promise<Array>} List of trackers
 */
// export const getAllTrackers = () => apiClient.get('/trackers/');

/**
 * Get a tracker by name
 * @param {string} trackerName - Tracker name (primary key)
 * @returns {Promise<Object>} Tracker object
 */
export const getTrackerByName = (trackerName) => apiClient.get(`/trackers/${trackerName}/`);

/**
 * Create a new tracker
 * @param {Object} data - { name, created_by, description? }
 * @returns {Promise<Object>} Created tracker
 */
export const createTracker = (data) => apiClient.post('/trackers/', data);

/**
 * Update an existing tracker
 * @param {string} trackerName - Tracker name
 * @param {Object} data - Updated fields
 * @returns {Promise<Object>} Updated tracker
 */
export const updateTracker = (trackerName, data) => apiClient.put(`/trackers/${trackerName}/`, data);

/**
 * Delete a tracker
 * @param {string} trackerName - Tracker name
 * @returns {Promise<void>}
 */
export const deleteTracker = (trackerName) => apiClient.delete(`/trackers/${trackerName}/`);




/* =======================
   Tracking (Execution Status)
   ======================= */

/**
 * Get all tracking records
 * @returns {Promise<Array>} All tracking records
 */
export const getAllTracking = () => apiClient.get('/tracking/');

/**
 * Get all tracking entries for a tracker
 * @param {string} trackerName - Tracker name
 * @returns {Promise<Array>} Node status list for tracker
 */
export const getTrackingByTracker = (trackerName) =>
  apiClient.get(`/tracking/by-tracker/${trackerName}/`);

/**
 * Get tracking entries by tracker + status
 * @param {string} trackerName - Tracker name
 * @param {string} status - e.g., 'passed', 'failed', 'in_progress'
 * @returns {Promise<Array>} Filtered tracking list
 */
export const getTrackingByTrackerAndStatus = (trackerName, status) =>
  apiClient.get(`/tracking/by-tracker-status/${trackerName}/${status}/`);

/**
 * Create a tracking entry
 * @param {Object} data - { tracker, node, status, comment?, updated_by? }
 * @returns {Promise<Object>} Created tracking
 */
export const createTracking = (data) => apiClient.post('/tracking/', data);

/**
 * Update tracking entry
 * @param {number} trackingId - ID of tracking record
 * @param {Object} data - { status?, comment?, updated_by? }
 * @returns {Promise<Object>} Updated tracking record
 */
export const updateTracking = (trackingId, data) => apiClient.put(`/tracking/${trackingId}/`, data);

/**
 * Delete a tracking entry
 * @param {number} trackingId - ID of tracking record
 * @returns {Promise<void>}
 */
export const deleteTracking = (trackingId) => apiClient.delete(`/tracking/${trackingId}/`);


export function getAllTrackers() {
  return Promise.resolve([
    {
      id: 1,
      title: 'Regression Test Run - July 2025',
      type: 'Test Run',
      date: '2025-07-15',
      status: 'Completed',
      progress: 100
    },
    {
      id: 2,
      title: 'Automation Coverage - Dashboard Module',
      type: 'Automation Tracker',
      date: '2025-07-20',
      status: 'In Progress',
      progress: 65
    },
    {
      id: 3,
      title: 'Smoke Tests - Release v2.3.4',
      type: 'Test Run',
      date: '2025-07-10',
      status: 'Completed',
      progress: 100
    },
    {
      id: 4,
      title: 'Bug Triage - July Sprint',
      type: 'Issue Tracker',
      date: '2025-07-25',
      status: 'Scheduled',
      progress: 0
    },
    {
      id: 5,
      title: 'Deployment Tracker - Staging Env',
      type: 'Deployment',
      date: '2025-07-18',
      status: 'Success',
      progress: 100
    },
    {
      id: 6,
      title: 'Manual QA - Billing Workflow',
      type: 'Manual Tracker',
      date: '2025-07-22',
      status: 'Pending Review',
      progress: 40
    }
  ]);
}
