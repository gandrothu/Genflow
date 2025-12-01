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
   Node (UI Components)
   ======================= */

/**
 * Get a single node by its ID.
 * @param {number} nodeId - Node ID.
 * @returns {Promise<Object>} The node data.
 */
export const getNodeById = (nodeId) => apiClient.get(`/nodes/${nodeId}/`);

/**
 * Get all nodes.
 * @returns {Promise<Array>} List of all nodes.
 */
export const getAllNodes = () => apiClient.get('/nodes/');

/**
 * Get all nodes belonging to a specific page.
 * @param {string} pageName - Name of the page.
 * @returns {Promise<Array>} List of nodes for the page.
 */
export const getNodesByPage = (pageName) => apiClient.get(`/nodes/by-page/${encodeURIComponent(pageName)}/`);

/**
 * Create a new node.
 * @param {Object} data - Node data: { name, page_name, type?, description? }.
 * @returns {Promise<Object>} The created node.
 */
export const createNode = (data) => apiClient.post('/nodes/', data);

/**
 * Update a node by ID.
 * @param {number} nodeId - Node ID.
 * @param {Object} data - Updated node fields.
 * @returns {Promise<Object>} The updated node.
 */
export const updateNode = (nodeId, data) => apiClient.put(`/nodes/${nodeId}/`, data);

/**
 * Delete a node by ID.
 * @param {number} nodeId - Node ID.
 * @returns {Promise<void>}
 */
export const deleteNode = (nodeId) => apiClient.delete(`/nodes/${nodeId}/`);

/**
 * Get unique, sorted list of all page names.
 * @returns {Promise<Array<string>>} List of page names.
 */
export const getAllPageNames = () => apiClient.get('/nodes/page-names/');

/* =======================
   Edge (Node Relationships)
   ======================= */

/**
 * Get all edges.
 * @returns {Promise<Array>} List of all edges.
 */
export const getAllEdges = () => apiClient.get('/edges/');

/**
 * Get edges for a specific page.
 * @param {string} pageName - Name of the page.
 * @returns {Promise<Array>} List of edges.
 */
export const getEdgesByPage = (pageName) => apiClient.get(`/edges/by-page/${encodeURIComponent(pageName)}/`);

/**
 * Create a new edge.
 * @param {Object} data - Edge data: { from_node, to_node, action?, hypothesis }.
 * @returns {Promise<Object>} The created edge.
 */
export const createEdge = (data) => apiClient.post('/edges/', data);

/**
 * Update an edge by ID.
 * @param {number} edgeId - ID of the edge.
 * @param {Object} data - Updated edge data.
 * @returns {Promise<Object>} Updated edge.
 */
export const updateEdge = (edgeId, data) => apiClient.put(`/edges/${edgeId}/`, data);

/**
 * Delete an edge by ID.
 * @param {number} edgeId - ID of the edge.
 * @returns {Promise<void>}
 */
export const deleteEdge = (edgeId) => apiClient.delete(`/edges/${edgeId}/`);

/* =======================
   Test Case Generation
   ======================= */

/**
 * Get generated test cases for a specific page.
 * @param {string} pageName - Name of the page.
 * @returns {Promise<Array>} List of generated test cases.
 */
export const getTestcasesByPage = (pageName) =>
   apiClient.get(`/testcases/by-page/${encodeURIComponent(pageName)}/`);

/**
 * Get generated test cases and associated automation code for a specific page.
 * @param {string} pageName - Name of the page.
 * @returns {Promise<Array>} List of generated test cases including automation code.
 */
export const getTestCasesWithAutomationByPage = (pageName) =>
   apiClient.get(`/testcases/by-page/${encodeURIComponent(pageName)}/`);