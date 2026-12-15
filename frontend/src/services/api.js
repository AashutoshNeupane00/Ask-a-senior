const API_URL = "http://localhost:5001/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  let response;

  try {
    response = await fetch(API_URL + path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await response.json();
  if (!response.ok) {
    throw Object.assign(new Error(data.message), { status: response.status });
  }
  return data;
}

export const registerUser = (form) => request("/auth/register", { method: "POST", body: JSON.stringify(form) });
export const loginUser = (form) => request("/auth/login", { method: "POST", body: JSON.stringify(form) });
export const getMe = () => request("/auth/me");
export const getUsers = () => request("/admin/users");
export const getCategories = () => request("/categories");
export const getQuestions = (params = {}) => request("/questions?" + new URLSearchParams(params));
export const askQuestion = (form) => request("/questions", { method: "POST", body: JSON.stringify(form) });
