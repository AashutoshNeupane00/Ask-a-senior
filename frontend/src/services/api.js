const SERVER_URL = "http://localhost:5001";
const API_URL = SERVER_URL + "/api";

// Turns a saved path like /uploads/abc.png into a full address for <img src>.
export const imageUrl = (path) => (path ? SERVER_URL + path : null);

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  let response;

  try {
    response = await fetch(API_URL + path, {
      ...options,
      headers: {
        // A FormData body (file upload) sets its own Content-Type, so only JSON bodies get one.
        ...(!(options.body instanceof FormData) && { "Content-Type": "application/json" }),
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

export const registerUser = (formData) => request("/auth/register", { method: "POST", body: formData });
export const loginUser = (form) => request("/auth/login", { method: "POST", body: JSON.stringify(form) });
export const getMe = () => request("/auth/me");
export const getUsers = () => request("/admin/users");
export const getCategories = () => request("/categories");
export const getQuestions = (params = {}) => request("/questions?" + new URLSearchParams(params));
export const upvoteQuestion = (id) => request(`/questions/${id}/upvote`, { method: "POST" });
export const answerQuestion = (id, form) => request(`/questions/${id}/answers`, { method: "POST", body: JSON.stringify(form) });
export const requestVerification = (year) => request("/auth/verification", { method: "POST", body: JSON.stringify({ year }) });
export const getAdminDashboard = () => request("/admin/dashboard");
export const decideVerification = (id, status) => request(`/admin/verifications/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
export const pinQuestion = (id) => request(`/admin/questions/${id}/pin`, { method: "PATCH" });
export const deleteQuestion = (id) => request(`/admin/questions/${id}`, { method: "DELETE" });
export const deleteAnswer = (id) => request(`/admin/answers/${id}`, { method: "DELETE" });
export const askQuestion = (form) => request("/questions", { method: "POST", body: JSON.stringify(form) });
export const updateProfile = (formData) => request("/users/me", { method: "PUT", body: formData });
export const changePassword = (form) => request("/users/me/password", { method: "PUT", body: JSON.stringify(form) });
export const removeProfilePicture = () => request("/users/me/picture", { method: "DELETE" });
export const updateQuestion = (id, form) => request(`/questions/${id}`, { method: "PUT", body: JSON.stringify(form) });
export const deleteMyQuestion = (id) => request(`/questions/${id}`, { method: "DELETE" });
export const updateAnswer = (id, form) => request(`/answers/${id}`, { method: "PUT", body: JSON.stringify(form) });
export const deleteMyAnswer = (id) => request(`/answers/${id}`, { method: "DELETE" });
export const createCategory = (form) => request("/admin/categories", { method: "POST", body: JSON.stringify(form) });
export const updateCategory = (id, form) => request(`/admin/categories/${id}`, { method: "PUT", body: JSON.stringify(form) });
export const removeCategory = (id) => request(`/admin/categories/${id}`, { method: "DELETE" });
export const changeUserRole = (id, role) => request(`/admin/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
export const removeUser = (id) => request(`/admin/users/${id}`, { method: "DELETE" });
