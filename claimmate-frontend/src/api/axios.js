import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000/api', // Tera backend port
});

// Ye interceptor har request se pehle localStorage se token nikal kar header me daal dega
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default API;