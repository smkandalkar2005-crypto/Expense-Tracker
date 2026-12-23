import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response
      ? error.response.data?.message || "Request failed"
      : "Cannot reach server";

    const normalizedError = new Error(message);
    const apiErrors = error.response?.data?.errors;

    if (Array.isArray(apiErrors)) {
      normalizedError.details = apiErrors;
    }

    return Promise.reject(normalizedError);
  }
);

export const getExpenses = async (params) => {
  const response = await api.get("/expenses", { params });
  return response.data;
};

export const getExpense = async (id) => {
  const response = await api.get(`/expenses/${id}`);
  return response.data;
};

export const createExpense = async (data) => {
  const response = await api.post("/expenses", data);
  return response.data;
};

export const updateExpense = async (id, data) => {
  const response = await api.put(`/expenses/${id}`, data);
  return response.data;
};

export const deleteExpense = async (id) => {
  const response = await api.delete(`/expenses/${id}`);
  return response.data;
};

export const getSummary = async () => {
  const response = await api.get("/expenses/summary");
  return response.data;
};
