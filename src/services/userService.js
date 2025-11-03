import axios from 'axios';

const API_URL = 'https://localhost:7191/api/auth'; // Adjust if your backend URL is different

const getProfile = async (token) => {
    const response = await axios.get(`${API_URL}/profile`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};

const updateProfile = async (profileData, token) => {
    const response = await axios.put(`${API_URL}/profile`, profileData, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};

const userService = {
    getProfile,
    updateProfile,
};

export default userService;
