import axios from 'axios';

const API_URL = 'https://localhost:7191/api/Location';

const getProvinces = async () => {
    const response = await axios.get(`${API_URL}/provinces`);
    return response.data;
};

const getWardsByProvinceId = async (provinceId) => {
    const response = await axios.get(`${API_URL}/wards/province/${provinceId}`);
    return response.data;
};

const locationService = {
    getProvinces,
    getWardsByProvinceId,
};

export default locationService;
