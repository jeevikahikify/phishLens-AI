import api from './api';

/**
 * Checks API server and MongoDB connectivity.
 * GET /api/health
 */
export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

/**
 * Submits a URL string for static phishing analysis.
 * POST /api/scans/url
 */
export const scanUrl = async (url) => {
  const response = await api.post('/scans/url', { url });
  return response.data.data.scan;
};

/**
 * Submits an email or message body for static phishing analysis.
 * POST /api/scans/message
 */
export const scanMessage = async (message) => {
  const response = await api.post('/scans/message', { message });
  return response.data.data.scan;
};

/**
 * Retrieves paginated, filterable scan history.
 * GET /api/scans
 */
export const getScans = async (params = {}) => {
  const cleanParams = {};

  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;
  if (params.type) cleanParams.type = params.type;
  if (params.classification) cleanParams.classification = params.classification;
  if (params.search && params.search.trim()) cleanParams.search = params.search.trim();

  const response = await api.get('/scans', { params: cleanParams });
  return response.data.data;
};

/**
 * Retrieves a single scan record by MongoDB ObjectId.
 * GET /api/scans/:id
 */
export const getScanById = async (id) => {
  const response = await api.get(`/scans/${id}`);
  return response.data.data.scan;
};

/**
 * Deletes a scan record by MongoDB ObjectId.
 * DELETE /api/scans/:id
 */
export const deleteScan = async (id) => {
  const response = await api.delete(`/scans/${id}`);
  return response.data.data;
};

/**
 * Retrieves aggregated dashboard counts and the 5 most recent scans.
 * GET /api/scans/stats
 */
export const getDashboardStats = async () => {
  const response = await api.get('/scans/stats');
  return response.data.data;
};
