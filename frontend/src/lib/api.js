import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const getSessionId = () => {
  let s = localStorage.getItem("msc_session_id");
  if (!s) {
    s = (crypto.randomUUID && crypto.randomUUID()) ||
        Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("msc_session_id", s);
  }
  return s;
};

export const generatePlan = (intake) =>
  axios.post(`${API}/generate-plan`, intake, { timeout: 120000 }).then(r => r.data);

export const listPlans = (sessionId) =>
  axios.get(`${API}/plans`, { params: { session_id: sessionId } }).then(r => r.data);

export const getPlan = (planId) =>
  axios.get(`${API}/plans/${planId}`).then(r => r.data);

export const deletePlan = (planId, sessionId) =>
  axios.delete(`${API}/plans/${planId}`, { params: { session_id: sessionId } }).then(r => r.data);
