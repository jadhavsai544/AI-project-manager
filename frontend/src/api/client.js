import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// Tasks
export const getTasks = () => api.get('/tasks').then(r => r.data);
export const createTask = (data) => api.post('/tasks', data).then(r => r.data);
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data).then(r => r.data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`).then(r => r.data);
export const getTaskRecommendations = (taskData) => api.post('/tasks/recommend', taskData).then(r => r.data);

// Team
export const getTeam = () => api.get('/team').then(r => r.data);
export const createMember = (data) => api.post('/team', data).then(r => r.data);
export const getMemberProfile = (id) => api.get(`/team/${id}/profile`).then(r => r.data);
export const recomputeMetrics = () => api.post('/team/recompute').then(r => r.data);

// Meetings
export const getMeetings = () => api.get('/meetings').then(r => r.data);
export const createMeeting = (data) => api.post('/meetings', data).then(r => r.data);
export const getMeeting = (id) => api.get(`/meetings/${id}`).then(r => r.data);
export const createMeetingTasks = (id) => api.post(`/meetings/${id}/create-tasks`).then(r => r.data);
export const deleteMeeting = (id) => api.delete(`/meetings/${id}`).then(r => r.data);

// Analytics
export const getInsights = () => api.get('/analytics/insights').then(r => r.data);
export const getRisks = () => api.get('/analytics/risks').then(r => r.data);
export const getTrends = () => api.get('/analytics/trends').then(r => r.data);
export const getBeforeAfter = () => api.get('/analytics/before-after').then(r => r.data);
export const getDashboard = () => api.get('/analytics/dashboard').then(r => r.data);

// Chat
export const sendChatMessage = (message) => api.post('/chat', { message }).then(r => r.data);

export default api;
