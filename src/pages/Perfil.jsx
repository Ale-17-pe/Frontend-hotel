import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaCrown, FaBed, FaHome, FaSignInAlt, FaCalendarAlt, FaUser, FaEnvelope, FaPhone, FaIdCard, FaSave, FaEdit, FaConciergeBell, FaLock, FaCamera } from 'react-icons/fa';

export default function Perfil() {
    const { isAuthenticated, user, getToken } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [mensaje, setMensaje] = useState(null);
    const [editando, setEditando] = useState(false);

    const [formData, setFormData] = useState({
        nombre: '',
        apellido: '',
        email: '',
        telefono: '',
        dni: ''
    });

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        // Cargar datos del usuario
        if (user) {
            setFormData({
                nombre: user.nombre || '',
                apellido: user.apellido || '',
                email: user.email || '',
                telefono: user.telefono || '',
                dni: user.dni || ''
            });
        }
    }, [isAuthenticated, user]);

    const handleGuardar = async () => {
        setLoading(true);
        setMensaje(null);
        try {
            const res = await fetch('/api/clientes/actualizar', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                setMensaje({ tipo: 'success', texto: 'Perfil actualizado correctamente' });
                setEditando(false);
                // Actualizar localStorage
                const updatedUser = { ...user, ...formData };
                localStorage.setItem('user', JSON.stringify(updatedUser));
            } else {
                const data = await res.json();
                setMensaje({ tipo: 'error', texto: data.message || 'Error al actualizar' });
            }
        } catch (error) {
            setMensaje({ tipo: 'error', texto: 'Error de conexión' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Navbar */}
            <nav className="bg-slate-900 sticky top-0 z-50 border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <Link to="/" className="flex items-center gap-2">
                            <FaCrown className="text-amber-500 text-2xl" />
                            <span className="text-xl font-bold text-white">Hotel El Silencio</span>
                        </Link>

                        <div className="hidden md:flex items-center gap-6">
                            <Link to="/" className="flex items-center gap-2 text-slate-300 hover:text-amber-400">
                                <FaHome /> Inicio
                            </Link>
                            <Link to="/habitaciones" className="flex items-center gap-2 text-slate-300 hover:text-amber-400">
                                <FaBed /> Habitaciones
                            </Link>
                            <Link to="/mis-reservas" className="flex items-center gap-2 text-slate-300 hover:text-amber-400">
                                <FaCalendarAlt /> Mis Reservas
                            </Link>

                            <div className="relative group">
                                <button className="flex items-center gap-2 text-amber-400 font-medium py-2">
                                    <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-slate-900 font-bold">
                                        {user?.nombre?.charAt(0) || 'U'}
                                    </div>
                                    <span>{user?.nombre || 'Mi Cuenta'}</span>
                                </button>

                                <div className="absolute right-0 top-full mt-1 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                    <Link to="/perfil" className="flex items-center gap-3 px-4 py-3 text-amber-400 bg-slate-800 rounded-t-xl">
                                        <FaConciergeBell /> Mi Perfil
                                    </Link>
                                    <button
                                        onClick={() => {
                                            localStorage.removeItem('token');
                                            localStorage.removeItem('user');
                                            window.location.href = '/';
                                        }}
                                        className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-slate-800 rounded-b-xl"
                                    >
                                        <FaSignInAlt className="rotate-180" /> Cerrar Sesión
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Content */}
            <div className="max-w-3xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="relative inline-block mb-4">
                        <div className="w-24 h-24 bg-gradient-to-r from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-4xl text-slate-900 font-bold">
                            {user?.nombre?.charAt(0) || 'U'}
                        </div>
                        <button className="absolute bottom-0 right-0 w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center text-white hover:bg-slate-700">
                            <FaCamera className="text-sm" />
                        </button>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">{user?.nombre} {user?.apellido}</h1>
                    <p className="text-slate-500">{user?.email}</p>
                </div>

                {/* Mensaje */}
                {mensaje && (
                    <div className={`mb-6 px-4 py-3 rounded-xl ${mensaje.tipo === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {mensaje.texto}
                    </div>
                )}

                {/* Formulario */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <FaUser className="text-amber-500" /> Información Personal
                        </h2>
                        {!editando && (
                            <button
                                onClick={() => setEditando(true)}
                                className="flex items-center gap-2 px-4 py-2 text-amber-600 hover:bg-amber-50 rounded-lg"
                            >
                                <FaEdit /> Editar
                            </button>
                        )}
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-slate-500 text-sm mb-2">Nombre</label>
                            <input
                                type="text"
                                value={formData.nombre}
                                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                disabled={!editando}
                                className={`w-full border rounded-xl px-4 py-3 ${editando ? 'bg-white border-amber-300' : 'bg-slate-50 border-slate-200'} text-slate-900`}
                            />
                        </div>
                        <div>
                            <label className="block text-slate-500 text-sm mb-2">Apellido</label>
                            <input
                                type="text"
                                value={formData.apellido}
                                onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                                disabled={!editando}
                                className={`w-full border rounded-xl px-4 py-3 ${editando ? 'bg-white border-amber-300' : 'bg-slate-50 border-slate-200'} text-slate-900`}
                            />
                        </div>
                        <div>
                            <label className="block text-slate-500 text-sm mb-2">Email</label>
                            <div className="relative">
                                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="email"
                                    value={formData.email}
                                    disabled
                                    className="w-full border rounded-xl pl-12 pr-4 py-3 bg-slate-50 border-slate-200 text-slate-500"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-slate-500 text-sm mb-2">Teléfono</label>
                            <div className="relative">
                                <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={formData.telefono}
                                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                                    disabled={!editando}
                                    className={`w-full border rounded-xl pl-12 pr-4 py-3 ${editando ? 'bg-white border-amber-300' : 'bg-slate-50 border-slate-200'} text-slate-900`}
                                />
                            </div>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-slate-500 text-sm mb-2">DNI</label>
                            <div className="relative">
                                <FaIdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={formData.dni}
                                    disabled
                                    className="w-full border rounded-xl pl-12 pr-4 py-3 bg-slate-50 border-slate-200 text-slate-500"
                                />
                            </div>
                        </div>
                    </div>

                    {editando && (
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setEditando(false)}
                                className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleGuardar}
                                disabled={loading}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold rounded-xl disabled:opacity-50"
                            >
                                <FaSave /> {loading ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                        </div>
                    )}
                </div>

                {/* Seguridad */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
                        <FaLock className="text-amber-500" /> Seguridad
                    </h2>
                    <button className="w-full flex items-center justify-between px-4 py-3 border border-slate-200 rounded-xl hover:bg-slate-50">
                        <span className="text-slate-700">Cambiar Contraseña</span>
                        <FaEdit className="text-slate-400" />
                    </button>
                </div>
            </div>
        </div>
    );
}
