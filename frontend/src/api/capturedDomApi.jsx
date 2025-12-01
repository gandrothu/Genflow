import axios from "axios";

/**
 * Axios client for the backend API.
 */
const apiClient = axios.create({
    baseURL: "http://localhost:8000/api",
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
});

/* =======================
   Captured DOM API
   ======================= */

/**
 * Get all captured DOMs
 * @returns {Promise<Array>}
 */
export const getAllCapturedDoms = () => apiClient.get("/captures/list/");

/**
 * Get a single captured DOM by ID
 * @param {number} id
 * @returns {Promise<Object>}
 */
export const getCapturedDomById = (id) => apiClient.get(`/captures/${id}/`);

/**
 * Delete a captured DOM by ID
 * @param {number} id
 * @returns {Promise<void>}
 */
export const deleteCapturedDom = (id) => apiClient.delete(`/captures/${id}/delete`);



/**
 * Update the page name of a captured DOM
 * @param {number} id - ID of the captured DOM
 * @param {string} pageName - New page name
 * @returns {Promise<Object>}
 */
export const updatePageName = (id, pageName) =>
    apiClient.patch(`/captures/${id}/update_page_name/`, { page_name: pageName });



// Add this function to your API file to fetch the existing page names
export const getCapturedDOMPageNames = () =>
    apiClient.get("/captures/page_names/");