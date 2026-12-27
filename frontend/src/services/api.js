import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Recommendations API
export const getRecommendations = async (params) => {
  const response = await api.post('/recommend', params);
  return response.data;
};

export const uploadResumeAndRecommend = async (formData) => {
  const response = await api.post('/recommend/resume', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getSkillGapAnalysis = async (params) => {
  const response = await api.post('/skill-gap', params);
  return response.data;
};

// Jobs API
export const getJobs = async (params) => {
  const response = await api.get('/jobs', { params });
  return response.data;
};

export const getJobDetail = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}`);
  return response.data;
};

// Analytics API
export const getAnalyticsOverview = async () => {
  const response = await api.get('/analytics/overview');
  return response.data;
};

// Skills API
export const getSkillsTaxonomy = async () => {
  const response = await api.get('/skills/taxonomy');
  return response.data;
};

export const searchSkills = async (query) => {
  const response = await api.get('/skills/search', { params: { q: query } });
  return response.data;
};

export const extractSkillsFromText = async (text) => {
  const response = await api.post('/skills/extract', { text });
  return response.data;
};


// Profile API
export const getUserProfile = async () => {
  const response = await api.get('/profile');
  return response.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await api.post('/profile', profileData);
  return response.data;
};

// Health Check API
export const getSystemHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export default api;
