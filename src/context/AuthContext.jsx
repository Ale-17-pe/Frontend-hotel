import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [pending2FA, setPending2FA] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        const response = await authApi.login(username, password);
        const data = response.data;

        if (data.pendiente2FA) {
            setPending2FA({ username, mensaje: data.mensaje });
            return { requires2FA: true, mensaje: data.mensaje };
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('user', JSON.stringify(data.cliente));
        setUser(data.cliente);
        return { requires2FA: false };
    };

    const verify2FA = async (codigo) => {
        if (!pending2FA) throw new Error('No hay login pendiente de 2FA');

        const response = await authApi.verify2FA(pending2FA.username, codigo);
        const data = response.data;

        localStorage.setItem('token', data.token);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('user', JSON.stringify(data.cliente));
        setUser(data.cliente);
        setPending2FA(null);
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        setUser(null);
        setPending2FA(null);
    };

    const isAdmin = user?.rol === 'ADMINISTRADOR';
    const isRecepcionista = user?.rol === 'RECEPCIONISTA';
    const isStaff = isAdmin || isRecepcionista;

    const getToken = () => localStorage.getItem('token');

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            pending2FA,
            login,
            verify2FA,
            logout,
            getToken,
            isAdmin,
            isRecepcionista,
            isStaff,
            isAuthenticated: !!user,
        }}>
            {children}
        </AuthContext.Provider>
    );
};
