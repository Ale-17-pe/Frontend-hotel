import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaCrown, FaBed, FaHome, FaSignInAlt, FaCalendarAlt, FaPlus, FaClock, FaCheck, FaTimes, FaEye, FaConciergeBell, FaQrcode } from 'react-icons/fa';
import QRCode from 'react-qr-code';

export default function MisReservas() {
    const { isAuthenticated, user, getToken } = useAuth();
    const navigate = useNavigate();
    const [reservas, setReservas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [qrReserva, setQrReserva] = useState(null); // Para modal QR

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        loadReservas();
    }, [isAuthenticated]);

    const loadReservas = async () => {
        try {
            const res = await fetch('/api/reservas/mis-reservas', {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (res.ok) {
                const data = await res.json();
                setReservas(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const estadoColors = {
        'CONFIRMADA': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        'PENDIENTE': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
        'ACTIVA': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        'EN_CURSO': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        'COMPLETADA': 'bg-slate-500/20 text-slate-400 border-slate-500/30',
        'CANCELADA': 'bg-red-500/20 text-red-400 border-red-500/30',
    };

    const estadoIcons = {
        'CONFIRMADA': <FaCheck />,
        'PENDIENTE': <FaClock />,
        'ACTIVA': <FaBed />,
        'EN_CURSO': <FaBed />,
        'COMPLETADA': <FaCheck />,
        'CANCELADA': <FaTimes />,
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
                            <Link to="/mis-reservas" className="flex items-center gap-2 text-amber-400 font-medium">
                                <FaCalendarAlt /> Mis Reservas
                            </Link>

                            <div className="relative group">
                                <button className="flex items-center gap-2 text-slate-300 hover:text-amber-400 py-2">
                                    <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-slate-900 font-bold">
                                        {user?.nombre?.charAt(0) || 'U'}
                                    </div>
                                    <span>{user?.nombre || 'Mi Cuenta'}</span>
                                </button>

                                <div className="absolute right-0 top-full mt-1 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                    <Link to="/perfil" className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-amber-400 rounded-t-xl">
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
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Mis Reservas</h1>
                        <p className="text-slate-600">Historial de tus reservas en El Silencio</p>
                    </div>
                    <Link
                        to="/habitaciones"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold rounded-xl hover:from-amber-300 hover:to-amber-500 transition-all"
                    >
                        <FaPlus /> Nueva Reserva
                    </Link>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"></div>
                    </div>
                )}

                {/* Reservas List */}
                {!loading && reservas.length > 0 && (
                    <div className="space-y-4">
                        {reservas.map((reserva) => (
                            <div
                                key={reserva.id}
                                className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 hover:shadow-xl transition-shadow"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-16 h-16 bg-amber-100 rounded-xl flex items-center justify-center">
                                            <FaBed className="text-amber-600 text-2xl" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <h3 className="text-lg font-bold text-slate-900">
                                                    {reserva.habitacion?.tipo || 'Habitación'} #{reserva.habitacion?.numero || '---'}
                                                </h3>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 border ${estadoColors[reserva.estado] || 'bg-slate-100'}`}>
                                                    {estadoIcons[reserva.estado]} {reserva.estado}
                                                </span>
                                            </div>
                                            <p className="text-slate-500 text-sm mb-2">
                                                Código: <span className="font-mono text-amber-600">{reserva.codigoReserva}</span>
                                            </p>
                                            <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                                                <span className="flex items-center gap-1">
                                                    <FaCalendarAlt className="text-slate-400" />
                                                    {new Date(reserva.fechaInicio).toLocaleDateString()}
                                                </span>
                                                {reserva.horaCheckin && (
                                                    <span className="flex items-center gap-1">
                                                        <FaClock className="text-slate-400" />
                                                        {reserva.horaCheckin}
                                                    </span>
                                                )}
                                                <span>
                                                    {reserva.tipoReserva === 'HORAS' ? '12 horas' : `${reserva.noches || 1} noche(s)`}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                        <p className="text-2xl font-bold text-amber-600">S/ {reserva.total}</p>
                                        <p className="text-slate-500 text-sm">Total</p>
                                        {/* Botón QR solo para reservas confirmadas */}
                                        {(reserva.estado === 'CONFIRMADA' || reserva.estado === 'EN_CURSO') && (
                                            <button
                                                onClick={() => setQrReserva(reserva)}
                                                className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-700 transition-colors"
                                            >
                                                <FaQrcode /> Ver QR
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {!loading && reservas.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
                        <FaBed className="text-6xl text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-700 mb-2">No tienes reservas aún</h3>
                        <p className="text-slate-500 mb-6">¡Haz tu primera reserva y disfruta de El Silencio!</p>
                        <Link
                            to="/habitaciones"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold rounded-xl"
                        >
                            <FaPlus /> Hacer Reserva
                        </Link>
                    </div>
                )}
            </div>

            {/* Modal QR */}
            {qrReserva && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/70" onClick={() => setQrReserva(null)} />
                    <div className="relative bg-white rounded-2xl p-8 max-w-sm w-full text-center">
                        <button
                            onClick={() => setQrReserva(null)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
                        >
                            <FaTimes className="text-xl" />
                        </button>

                        <h3 className="text-xl font-bold text-slate-900 mb-2">Tu Código de Reserva</h3>
                        <p className="text-slate-500 mb-6">Muestra este QR en recepción</p>

                        <div className="bg-white p-4 rounded-xl border-2 border-slate-200 inline-block mb-4">
                            <QRCode
                                value={qrReserva.codigoReserva}
                                size={200}
                                level="H"
                            />
                        </div>

                        <p className="font-mono text-2xl font-bold text-amber-600 mb-2">
                            {qrReserva.codigoReserva}
                        </p>
                        <p className="text-slate-500 text-sm">
                            {qrReserva.habitacion?.tipo} #{qrReserva.habitacion?.numero}
                        </p>
                        <p className="text-slate-400 text-sm mt-2">
                            {new Date(qrReserva.fechaInicio).toLocaleDateString()}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
