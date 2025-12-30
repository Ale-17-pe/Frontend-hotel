import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor para agregar token JWT a las peticiones
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authApi = {
    login: (username, password) => api.post('/auth/login', { username, password }),
    verify2FA: (username, codigo) => api.post('/auth/verify-2fa', { username, codigo }),
    resend2FA: (username) => api.post(`/auth/resend-2fa?username=${username}`),
    register: (data) => api.post('/auth/register', data),
    me: () => api.get('/auth/me'),
    forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
    resetPassword: (email, codigo, newPassword) => api.post('/auth/reset-password', { email, codigo, newPassword }),
};

// Habitaciones API
export const habitacionesApi = {
    listar: () => api.get('/habitaciones'),
    disponibles: () => api.get('/habitaciones/disponibles'),
    obtener: (id) => api.get(`/habitaciones/${id}`),
    dashboard: () => api.get('/habitaciones/dashboard'),
    crear: (data) => api.post('/habitaciones', data),
    cambiarEstado: (id, estado) => api.patch(`/habitaciones/${id}/estado?estado=${estado}`),
};

// Reservas API
export const reservasApi = {
    listar: () => api.get('/reservas'),
    obtener: (id) => api.get(`/reservas/${id}`),
    buscarPorCodigo: (codigo) => api.get(`/reservas/codigo/${codigo}`),
    checkin: (id) => api.post(`/reservas/${id}/checkin`),
    checkout: (id) => api.post(`/reservas/${id}/checkout`),
    walkIn: (formData) => api.post('/reservas/walkin', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

export default api;
