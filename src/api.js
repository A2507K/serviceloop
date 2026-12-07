const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const getHeaders = (body) => {
  const token = localStorage.getItem("serviceloop_token");
  const isFormData = body instanceof FormData;

  const headers = {};

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

const handleResponse = async (response, endpoint) => {
  let data = {};

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (response.status === 401) {
    const isAuthRequest =
      endpoint.includes("/auth/login") ||
      endpoint.includes("/auth/register");

    if (!isAuthRequest && localStorage.getItem("serviceloop_token")) {
      localStorage.removeItem("serviceloop_token");
      localStorage.removeItem("serviceloop_user");

      window.location.replace("/");
    }
  }

  if (!response.ok) {
    const error = new Error(data.message || "Request failed");

    error.response = {
      data,
      status: response.status,
    };

    throw error;
  }

  return data;
};

const api = {
  async get(endpoint) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "GET",
      headers: getHeaders(),
    });

    return handleResponse(response, endpoint);
  },

  async post(endpoint, body) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: getHeaders(body),
      body: body instanceof FormData ? body : JSON.stringify(body),
    });

    return handleResponse(response, endpoint);
  },

  async patch(endpoint, body = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "PATCH",
      headers: getHeaders(body),
      body: body instanceof FormData ? body : JSON.stringify(body),
    });

    return handleResponse(response, endpoint);
  },

  async delete(endpoint) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "DELETE",
      headers: getHeaders(),
    });

    return handleResponse(response, endpoint);
  },
};

export default api;
