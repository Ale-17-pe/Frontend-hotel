import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    FaCalendarCheck, FaBed, FaClock, FaUsers, FaSearch,
    FaUserPlus, FaCheckCircle, FaArrowRight, FaDoorOpen
} from 'react-icons/fa';

export default function RecepcionDashboard() {
    const { getToken, user } = useAuth();
    const [stats, setStats] = useState({
        arrivals: 0,
        checkouts: 0,
        inHouse: 0,
        available: 0
    });
    const [reservasHoy, setReservasHoy] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            // Cargar reservas
            const resReservas = await fetch('/api/reservas', {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            const reservas = resReservas.ok ? await resReservas.json() : [];

            // Cargar habitaciones
            const resHabs = await fetch('/api/habitaciones', {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            const habitaciones = resHabs.ok ? await resHabs.json() : [];

            // Calcular estadísticas
            const hoy = new Date().toISOString().split('T')[0];
            const llegadasHoy = reservas.filter(r =>
                r.fechaInicio === hoy && r.estado === 'CONFIRMADA'
            );
            const checkoutsHoy = reservas.filter(r =>
                r.fechaFin === hoy && r.estado === 'EN_CURSO'
            );
            const enCurso = reservas.filter(r => r.estado === 'EN_CURSO');
            const disponibles = habitaciones.filter(h => h.estado === 'DISPONIBLE');

            setStats({
                arrivals: llegadasHoy.length,
                checkouts: checkoutsHoy.length,
                inHouse: enCurso.length,
                available: disponibles.length
            });

            setReservasHoy([...llegadasHoy, ...checkoutsHoy].slice(0, 5));
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Buenos días';
        if (hour < 18) return 'Buenas tardes';
        return 'Buenas noches';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-500/20 to-amber-600/10 border border-amber-500/30 rounded-2xl p-6">
                <h1 className="text-2xl font-bold text-white mb-1">
                    {getGreeting()}, {user?.nombre || 'Recepcionista'}
                </h1>
                <p className="text-slate-400">
                    {new Date().toLocaleDateString('es-PE', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    })}
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                    icon={FaCalendarCheck}
                    label="Llegadas Hoy"
                    value={stats.arrivals}
                    color="amber"
                />
                <StatCard
                    icon={FaDoorOpen}
                    label="Check-outs"
                    value={stats.checkouts}
                    color="blue"
                />
                <StatCard
                    icon={FaUsers}
                    label="En Casa"
                    value={stats.inHouse}
                    color="emerald"
                />
                <StatCard
                    icon={FaBed}
                    label="Disponibles"
                    value={stats.available}
                    color="purple"
                />
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 gap-4">
                <Link
                    to="/recepcion/buscar"
                    className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 hover:border-amber-500/50 transition-all group"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-amber-500/20 rounded-xl flex items-center justify-center">
                            <FaSearch className="text-amber-400 text-2xl" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-white">Buscar Reserva</h3>
                            <p className="text-slate-400 text-sm">Por código o DNI del cliente</p>
                        </div>
                        <FaArrowRight className="text-slate-600 group-hover:text-amber-400 transition-colors" />
                    </div>
                </Link>

                <Link
                    to="/recepcion/walkin"
                    className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 hover:border-emerald-500/50 transition-all group"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                            <FaUserPlus className="text-emerald-400 text-2xl" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-white">Walk-In</h3>
                            <p className="text-slate-400 text-sm">Registrar cliente sin reserva</p>
                        </div>
                        <FaArrowRight className="text-slate-600 group-hover:text-emerald-400 transition-colors" />
                    </div>
                </Link>
            </div>

            {/* Reservas del Día */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <FaClock className="text-amber-400" /> Actividad del Día
                    </h2>
                    <Link to="/recepcion/buscar" className="text-amber-400 text-sm hover:underline">
                        Ver todas →
                    </Link>
                </div>

                {reservasHoy.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                        <FaCheckCircle className="text-4xl mx-auto mb-2 text-emerald-500" />
                        <p>No hay actividad pendiente para hoy</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {reservasHoy.map((reserva) => (
                            <div
                                key={reserva.id}
                                className="flex items-center justify-between bg-slate-900/50 rounded-xl p-4"
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${reserva.estado === 'CONFIRMADA'
                                            ? 'bg-amber-500/20 text-amber-400'
                                            : 'bg-blue-500/20 text-blue-400'
                                        }`}>
                                        {reserva.estado === 'CONFIRMADA' ? <FaCalendarCheck /> : <FaDoorOpen />}
                                    </div>
                                    <div>
                                        <p className="text-white font-medium">
                                            {reserva.cliente?.nombre} {reserva.cliente?.apellido}
                                        </p>
                                        <p className="text-slate-500 text-sm">
                                            Hab #{reserva.habitacion?.numero} • {reserva.codigoReserva}
                                        </p>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${reserva.estado === 'CONFIRMADA'
                                        ? 'bg-amber-500/20 text-amber-400'
                                        : 'bg-blue-500/20 text-blue-400'
                                    }`}>
                                    {reserva.estado === 'CONFIRMADA' ? 'Check-In' : 'Check-Out'}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color }) {
    const colors = {
        amber: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
        blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    };

    return (
        <div className={`${colors[color]} border rounded-2xl p-4`}>
            <Icon className="text-2xl mb-2" />
            <p className="text-3xl font-bold text-white">{value}</p>
            <p className="text-sm opacity-80">{label}</p>
        </div>
    );
}
