// ============================================
// API Service - Centralized API calls
// ============================================

// Auto-detect API URL based on current hostname
// If accessing from network IP (phone), use network IP for API too
// Otherwise use localhost or env variable
const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  
  // If VITE_API_URL is explicitly set and doesn't contain localhost, use it
  if (envUrl && !envUrl.includes('localhost')) {
    return envUrl;
  }
  
  // Get current hostname (e.g., '192.168.1.17' or 'localhost')
  const hostname = window.location.hostname;
  
  // If accessing from network IP, use same IP for API
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    return `http://${hostname}:8000/api`;
  }
  
  // Default to localhost or env variable
  return envUrl || 'http://localhost:8000/api';
};

const API_BASE_URL = getApiBaseUrl();

// Helper function to get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Helper function to set auth token
const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('authToken', token);
  } else {
    localStorage.removeItem('authToken');
  }
};

// Helper function to get current user from localStorage
const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// Helper function to set current user
const setCurrentUser = (user) => {
  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    localStorage.removeItem('user');
  }
};

// Generic fetch wrapper
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  try {
    console.log('API Request:', `${API_BASE_URL}${endpoint}`, config);
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    let data;
    
    // Get response text first to check if it's empty
    const responseText = await response.text();
    
    if (!responseText || responseText.trim() === '') {
      throw new Error(`Server returned empty response (${response.status} ${response.statusText})`);
    }
    
    if (contentType && contentType.includes('application/json')) {
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        throw new Error(`Invalid JSON response: ${responseText.substring(0, 200)}`);
      }
    } else {
      throw new Error(`Server error: ${responseText || response.statusText}`);
    }

    if (!response.ok) {
      console.error('API Error Response:', data);
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    console.log('API Success Response:', data);
    return data;
  } catch (error) {
    console.error('API Error:', endpoint, error);
    throw error;
  }
};

// ============================================
// Authentication API
// ============================================

export const authAPI = {
  login: async (username, password) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    if (response.success && response.token) {
      setAuthToken(response.token);
      setCurrentUser(response.user);
    }

    return response;
  },

  changePassword: async (username, newPassword) => {
    const response = await apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ username, newPassword }),
    });

    return response;
  },

  verify: async () => {
    try {
      const response = await apiRequest('/auth/verify');
      if (response.success) {
        setCurrentUser(response.user);
      }
      return response;
    } catch (error) {
      // Token invalid, clear storage
      logout();
      return { success: false };
    }
  },

  logout: () => {
    setAuthToken(null);
    setCurrentUser(null);
  },
};

// ============================================
// Customer API
// ============================================

export const customerAPI = {
  getAll: async () => {
    const response = await apiRequest('/customers');
    return response.data || [];
  },

  getById: async (id) => {
    const response = await apiRequest(`/customers/${id}`);
    return response.data;
  },

  checkMobile: async (mobile) => {
    const response = await apiRequest(`/customers/check-mobile/${mobile}`);
    return response;
  },

  create: async (customerData) => {
    const response = await apiRequest('/customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
    return response;
  },

  update: async (id, customerData) => {
    const response = await apiRequest(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customerData),
    });
    return response;
  },

  getMapData: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const endpoint = query ? `/customers/map-data?${query}` : '/customers/map-data';
    const response = await apiRequest(endpoint);
    return response.data || [];
  },
};

// ============================================
// Enquiry API
// ============================================

export const enquiryAPI = {
  getMapData: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const endpoint = query ? `/enquiries/map-data?${query}` : '/enquiries/map-data';
    const response = await apiRequest(endpoint);
    return response.data || [];
  },
  getAll: async () => {
    const response = await apiRequest('/enquiries');
    return response.data || [];
  },

  getMyEnquiries: async () => {
    const response = await apiRequest('/enquiries/my-enquiries');
    return response.data || [];
  },

  getById: async (id) => {
    const response = await apiRequest(`/enquiries/${id}`);
    return response.data;
  },

  create: async (enquiryData) => {
    const response = await apiRequest('/enquiries', {
      method: 'POST',
      body: JSON.stringify(enquiryData),
    });
    return response;
  },

  update: async (id, enquiryData) => {
    const response = await apiRequest(`/enquiries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(enquiryData),
    });
    return response;
  },

  delete: async (id) => {
    const response = await apiRequest(`/enquiries/${id}`, {
      method: 'DELETE',
    });
    return response;
  },

};

// ============================================
// Follow-up API
// ============================================

export const followUpAPI = {
  getAll: async () => {
    const response = await apiRequest('/follow-ups');
    return response.data || [];
  },

  getByEnquiryId: async (enquiryId) => {
    const response = await apiRequest(`/follow-ups/enquiry/${enquiryId}`);
    return response.data || [];
  },

  getById: async (id) => {
    const response = await apiRequest(`/follow-ups/${id}`);
    return response.data;
  },

  create: async (followUpData) => {
    const response = await apiRequest('/follow-ups', {
      method: 'POST',
      body: JSON.stringify(followUpData),
    });
    return response;
  },
};

// ============================================
// Admin API
// ============================================

export const adminAPI = {
  getUsers: async () => {
    const response = await apiRequest('/admin/users');
    return response.data || [];
  },

  createUser: async (userData) => {
    const response = await apiRequest('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    return response;
  },

  resetPassword: async (userId) => {
    const response = await apiRequest(`/admin/users/${userId}/reset-password`, {
      method: 'POST',
    });
    return response;
  },

  toggleDisableUser: async (userId) => {
    const response = await apiRequest(`/admin/users/${userId}/toggle-disable`, {
      method: 'PUT',
    });
    return response;
  },

  getStats: async () => {
    const response = await apiRequest('/admin/stats');
    return response.data;
  },

  getCustomerReport: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const endpoint = query ? `/admin/reports/customers?${query}` : '/admin/reports/customers';
    const response = await apiRequest(endpoint);
    return response.data || [];
  },

  getEnquiryReport: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const endpoint = query ? `/admin/reports/enquiries?${query}` : '/admin/reports/enquiries';
    const response = await apiRequest(endpoint);
    return response.data || [];
  },
};

// ============================================
// Dashboard API
// ============================================

export const dashboardAPI = {
  getData: async () => {
    const response = await apiRequest('/dashboard');
    // PHP API returns { success: true, data: { monthlyMetrics, followUpsToday, recentEnquiries } }
    // apiRequest returns the parsed JSON, so response is the full object
    // Return response.data which contains { monthlyMetrics, followUpsToday, recentEnquiries }
    console.log('Dashboard API - Full response:', response);
    console.log('Dashboard API - response.data:', response.data);
    return response.data || response;
  },
};

// ============================================
// Tractor Models API
// ============================================

export const tractorModelsAPI = {
  getBrands: async () => {
    const response = await apiRequest('/tractor-models/brands');
    return response.data || [];
  },

  getModelsByBrand: async (brand) => {
    const response = await apiRequest(`/tractor-models/brand/${brand}`);
    return response.data || [];
  },

  getAllModels: async () => {
    const response = await apiRequest('/tractor-models/models');
    return response.data || [];
  },
};

// ============================================
// Upload API
// ============================================

export const uploadAPI = {
  uploadTractorPhotos: async (photos) => {
    if (!photos || photos.length === 0) {
      throw new Error('No photos provided for upload');
    }

    const formData = new FormData();
    photos.forEach((photo, index) => {
      console.log(`Adding photo ${index + 1}:`, photo.name || 'Blob', photo.size, 'bytes');
      formData.append('photos', photo);
    });

    const token = getAuthToken();
    console.log('Uploading photos to:', `${API_BASE_URL}/upload/tractor-photos`);
    console.log('Auth token present:', !!token);
    console.log('Number of photos:', photos.length);
    
    try {
      const response = await fetch(`${API_BASE_URL}/upload/tractor-photos`, {
        method: 'POST',
        // DO NOT set Content-Type - browser sets it automatically with boundary for FormData
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` })
        },
        body: formData
      });

      console.log('Upload response status:', response.status);
      console.log('Upload response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        // Check if response is JSON or HTML
        const contentType = response.headers.get('content-type');
        let errorMessage = 'Failed to upload photos';
        let errorDetails = null;
        
        if (contentType && contentType.includes('application/json')) {
          try {
            const error = await response.json();
            errorMessage = error.message || errorMessage;
            errorDetails = error.errors || error.debug || null;
            console.error('Upload error response:', error);
          } catch (e) {
            console.error('Error parsing error response:', e);
          }
        } else {
          // HTML error page or other non-JSON response
          const text = await response.text();
          console.error('Non-JSON error response:', text.substring(0, 200));
          errorMessage = `Server error (${response.status}). ${text.substring(0, 100)}`;
          
          if (response.status === 401) {
            errorMessage = 'Authentication required. Please log in again.';
          } else if (response.status === 404) {
            errorMessage = 'Upload endpoint not found. Please check server configuration.';
          } else if (response.status === 413) {
            errorMessage = 'File too large. Please compress the image or use a smaller file (max 5MB).';
          } else if (response.status === 400) {
            errorMessage = errorMessage || 'Invalid file or upload request.';
          } else if (response.status >= 500) {
            errorMessage = 'Server error occurred. Please check server logs.';
          } else {
            errorMessage = `Upload failed with status ${response.status}`;
          }
        }
        
        const uploadError = new Error(errorMessage);
        if (errorDetails) {
          uploadError.details = errorDetails;
        }
        throw uploadError;
      }

      // Parse successful response
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const result = await response.json();
        console.log('Upload successful:', result);
        return result;
      } else {
        throw new Error('Server returned non-JSON response');
      }
    } catch (error) {
      console.error('Upload API error:', error);
      throw error;
    }
  },
};

// ============================================
// Export helpers
// ============================================

export const logout = authAPI.logout;
export { getCurrentUser, getAuthToken };

