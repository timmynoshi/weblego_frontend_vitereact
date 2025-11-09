import axios from 'axios';

const API_URL = 'https://localhost:7191/api/auth'; // Use HTTPS endpoint

const login = async (username, password) => {
  const response = await axios.post(`${API_URL}/login`, {
    Username: username, // Use PascalCase to match backend DTO
    Password: password, // Use PascalCase to match backend DTO
  });
  if (response.data && response.data.token) {
    localStorage.setItem('token', response.data.token);
    // You can also store user profile data separately if needed
    localStorage.setItem('user', JSON.stringify(response.data.userProfile));
  }
  return response.data;
};

const register = async (userData) => {
  const response = await axios.post(`${API_URL}/register`, {
    Username: userData.username,
    Email: userData.email,
    Password: userData.password,
    FullName: userData.fullName,
    DateOfBirth: userData.dateOfBirth,
    PhoneNumber: userData.phoneNumber,
    Address: userData.streetAddress,
    Ward: userData.ward,
  });
  return response.data;
};

const logout = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
};

const getCurrentUser = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error("Failed to parse user from localStorage", error);
    localStorage.removeItem('user'); // Clear corrupted data
    return null;
  }
};

const authService = {
  register,
  login,
  logout,
  getCurrentUser,
};

export default authService;
