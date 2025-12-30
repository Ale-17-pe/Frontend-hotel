import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { habitacionesApi, reservasApi } from '../../services/api';
import {
    FaBed, FaDoorOpen, FaBroom, FaCalendarCheck, FaMoneyBillWave,
    FaArrowUp, FaArrowDown, FaUserCheck, FaClock, FaChartLine,
    FaWalking, FaCalendarAlt, FaUsers, FaChartPie, FaChartBar
} from 'react-icons/fa';
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from 'recharts';

const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#6366f1'];

export default function AdminDashboard() {
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState(null);
    const [reservas, setReservas] = useState([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [habResponse, resResponse] = await Promise.all([
                habitacionesApi.dashboard(),
                reservasApi.listar()
            ]);
            setDashboardData(habResponse.data);
            setReservas(resResponse.data);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    // Calcular estadísticas
    const hoy = new Date().toISOString().split('T')[0];
    const reservasHoy = reservas.filter(r => r.fechaInicio === hoy || r.fechaFin === hoy);
    const reservasActivas = reservas.filter(r => r.estado === 'EN_CURSO' || r.estado === 'ACTIVA');
    const reservasPendientes = reservas.filter(r => r.estado === 'CONFIRMADA');
    const reservasCompletadas = reservas.filter(r => r.estado === 'COMPLETADA');

    // Ingresos
    const ingresosMes = reservas.reduce((sum, r) => sum + (parseFloat(r.total) || 0), 0);
    const ingresosHoy = reservasHoy.reduce((sum, r) => sum + (parseFloat(r.total) || 0), 0);

    // Datos para gráficos
    const ocupacionData = [
        { name: 'Disponibles', value: dashboardData?.totalDisponibles || 0, color: '#10b981' },
        { name: 'Ocupadas', value: dashboardData?.totalOcupadas || 0, color: '#ef4444' },
        { name: 'Limpieza', value: dashboardData?.totalLimpieza || 0, color: '#f59e0b' },
    ];

    const reservasEstadoData = [
        { name: 'Activas', value: reservasActivas.length, color: '#10b981' },
        { name: 'Pendientes', value: reservasPendientes.length, color: '#3b82f6' },
        { name: 'Completadas', value: reservasCompletadas.length, color: '#6b7280' },
    ];

    // Ingresos por día (últimos 7 días simulado)
    const ingresosChartData = [
        { dia: 'Lun', ingresos: Math.round(ingresosMes * 0.12) },
        { dia: 'Mar', ingresos: Math.round(ingresosMes * 0.18) },
        { dia: 'Mié', ingresos: Math.round(ingresosMes * 0.15) },
        { dia: 'Jue', ingresos: Math.round(ingresosMes * 0.20) },
        { dia: 'Vie', ingresos: Math.round(ingresosMes * 0.22) },
        { dia: 'Sáb', ingresos: Math.round(ingresosMes * 0.25) },
        { dia: 'Dom', ingresos: Math.round(ingresosMes * 0.18) },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                <h3 className="text-white font-semibold mb-4">Acciones Rápidas</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Link to="/admin/walkin" className="flex flex-col items-center gap-2 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl hover:bg-amber-500/20 transition-colors group">
                        <FaWalking className="text-2xl text-amber-400 group-hover:scale-110 transition-transform" />
                        <span className="text-white text-sm font-medium">Nuevo Walk-In</span>
                    </Link>
                    <Link to="/admin/reservas" className="flex flex-col items-center gap-2 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl hover:bg-blue-500/20 transition-colors group">
                        <FaCalendarCheck className="text-2xl text-blue-400 group-hover:scale-110 transition-transform" />
                        <span className="text-white text-sm font-medium">Ver Reservas</span>
                    </Link>
                    <Link to="/admin/habitaciones" className="flex flex-col items-center gap-2 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl hover:bg-emerald-500/20 transition-colors group">
                        <FaBed className="text-2xl text-emerald-400 group-hover:scale-110 transition-transform" />
                        <span className="text-white text-sm font-medium">Habitaciones</span>
                    </Link>
                    <Link to="/admin/habitaciones" className="flex flex-col items-center gap-2 p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl hover:bg-purple-500/20 transition-colors group">
                        <FaBroom className="text-2xl text-purple-400 group-hover:scale-110 transition-transform" />
                        <span className="text-white text-sm font-medium">Limpieza</span>
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard icon={<FaBed />} label="Total Habitaciones" value={dashboardData?.totalHabitaciones || 0} color="blue" />
                <StatCard icon={<FaDoorOpen />} label="Disponibles" value={dashboardData?.totalDisponibles || 0} color="emerald"
                    trend={`${Math.round((dashboardData?.totalDisponibles / dashboardData?.totalHabitaciones) * 100) || 0}%`} trendUp />
                <StatCard icon={<FaUserCheck />} label="Ocupadas" value={dashboardData?.totalOcupadas || 0} color="red"
                    trend={`${Math.round((dashboardData?.totalOcupadas / dashboardData?.totalHabitaciones) * 100) || 0}%`} />
                <StatCard icon={<FaBroom />} label="En Limpieza" value={dashboardData?.totalLimpieza || 0} color="amber" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Ocupación Pie Chart */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <FaChartPie className="text-amber-400" /> Estado de Habitaciones
                    </h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={ocupacionData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, value }) => `${name}: ${value}`}
                                    labelLine={false}
                                >
                                    {ocupacionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Legend
                                    formatter={(value) => <span style={{ color: '#94a3b8' }}>{value}</span>}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Ingresos Bar Chart */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <FaChartBar className="text-emerald-400" /> Ingresos Semanales
                    </h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={ingresosChartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="dia" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                                    itemStyle={{ color: '#10b981' }}
                                    formatter={(value) => [`S/ ${value}`, 'Ingresos']}
                                />
                                <Bar dataKey="ingresos" fill="#10b981" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Ingresos Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/5 border border-emerald-500/30 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                            <FaMoneyBillWave className="text-2xl text-emerald-400" />
                        </div>
                        <div className="flex items-center gap-1 text-emerald-400 text-sm">
                            <FaArrowUp /> Hoy
                        </div>
                    </div>
                    <p className="text-slate-400 text-sm">Ingresos Hoy</p>
                    <p className="text-3xl font-bold text-white">S/ {ingresosHoy.toFixed(2)}</p>
                    <p className="text-slate-500 text-sm mt-1">{reservasHoy.length} transacciones</p>
                </div>

                <div className="bg-gradient-to-br from-amber-500/20 to-amber-600/5 border border-amber-500/30 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                            <FaChartLine className="text-2xl text-amber-400" />
                        </div>
                        <div className="flex items-center gap-1 text-amber-400 text-sm">
                            <FaCalendarAlt /> Mes
                        </div>
                    </div>
                    <p className="text-slate-400 text-sm">Ingresos del Mes</p>
                    <p className="text-3xl font-bold text-white">S/ {ingresosMes.toFixed(2)}</p>
                    <p className="text-slate-500 text-sm mt-1">{reservas.length} reservas</p>
                </div>

                <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/5 border border-blue-500/30 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                            <FaUsers className="text-2xl text-blue-400" />
                        </div>
                        <div className="flex items-center gap-1 text-blue-400 text-sm">
                            <FaUserCheck /> Activos
                        </div>
                    </div>
                    <p className="text-slate-400 text-sm">Huéspedes Actuales</p>
                    <p className="text-3xl font-bold text-white">{reservasActivas.length}</p>
                    <p className="text-slate-500 text-sm mt-1">{reservasPendientes.length} pendientes check-in</p>
                </div>
            </div>

            {/* Reservas State Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <FaCalendarCheck className="text-blue-400" /> Estado de Reservas
                    </h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={[
                                { name: 'Activas', cantidad: reservasActivas.length },
                                { name: 'Pendientes', cantidad: reservasPendientes.length },
                                { name: 'Hoy', cantidad: reservasHoy.length },
                                { name: 'Completadas', cantidad: reservasCompletadas.length },
                            ]}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="name" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                                    itemStyle={{ color: '#3b82f6' }}
                                />
                                <Area type="monotone" dataKey="cantidad" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Últimas Reservas */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <FaClock className="text-purple-400" /> Últimas Reservas
                    </h3>
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                        {reservas.slice(0, 5).map((r) => (
                            <div key={r.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-xl">
                                <div>
                                    <p className="text-white font-medium">{r.codigoReserva}</p>
                                    <p className="text-slate-400 text-sm">{r.cliente?.nombre} {r.cliente?.apellido}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-emerald-400 font-bold">S/ {r.total}</p>
                                    <span className={`text-xs px-2 py-0.5 rounded ${r.estado === 'EN_CURSO' ? 'bg-emerald-500/20 text-emerald-400' :
                                            r.estado === 'CONFIRMADA' ? 'bg-blue-500/20 text-blue-400' :
                                                'bg-slate-500/20 text-slate-400'
                                        }`}>{r.estado}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Habitaciones por Estado - Visual */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <HabitacionesList title="Disponibles" habitaciones={dashboardData?.disponibles || []} color="emerald" icon={<FaDoorOpen />} />
                <HabitacionesList title="Ocupadas" habitaciones={dashboardData?.ocupadas || []} color="red" icon={<FaUserCheck />} />
                <HabitacionesList title="Limpieza/Mantenimiento" habitaciones={dashboardData?.enLimpieza || []} color="amber" icon={<FaBroom />} />
            </div>
        </div>
    );
}

function StatCard({ icon, label, value, color, trend, trendUp }) {
    const colors = {
        blue: 'from-blue-500/20 to-blue-600/5 border-blue-500/30 text-blue-400',
        emerald: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/30 text-emerald-400',
        red: 'from-red-500/20 to-red-600/5 border-red-500/30 text-red-400',
        amber: 'from-amber-500/20 to-amber-600/5 border-amber-500/30 text-amber-400',
    };

    return (
        <div className={`bg-gradient-to-br ${colors[color]} border rounded-2xl p-5`}>
            <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 bg-${color}-500/20 rounded-xl flex items-center justify-center`}>
                    <span className="text-xl">{icon}</span>
                </div>
                {trend && (
                    <div className={`flex items-center gap-1 text-sm ${trendUp ? 'text-emerald-400' : 'text-slate-400'}`}>
                        {trendUp && <FaArrowUp className="text-xs" />}
                        <span>{trend}</span>
                    </div>
                )}
            </div>
            <p className="text-slate-400 text-sm mb-1">{label}</p>
            <p className="text-3xl font-bold text-white">{value}</p>
        </div>
    );
}

function HabitacionesList({ title, habitaciones, color, icon }) {
    const borderColors = { emerald: 'border-emerald-500/30', red: 'border-red-500/30', amber: 'border-amber-500/30' };
    const textColors = { emerald: 'text-emerald-400', red: 'text-red-400', amber: 'text-amber-400' };

    return (
        <div className={`bg-slate-800/50 border ${borderColors[color]} rounded-2xl p-5`}>
            <div className="flex items-center gap-2 mb-4">
                <span className={textColors[color]}>{icon}</span>
                <h3 className="text-white font-semibold">{title}</h3>
                <span className={`ml-auto ${textColors[color]} text-sm font-bold`}>{habitaciones.length}</span>
            </div>
            {habitaciones.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-4">Sin habitaciones</p>
            ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                    {habitaciones.map((hab) => (
                        <div key={hab.id} className="flex items-center justify-between py-2 px-3 bg-slate-900/50 rounded-lg">
                            <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full bg-${color}-400`}></span>
                                <span className="text-white font-medium">#{hab.numero}</span>
                            </div>
                            <div className="text-right">
                                <span className="text-slate-400 text-sm">{hab.tipo}</span>
                                <p className="text-amber-400 text-xs">S/ {hab.precio}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
