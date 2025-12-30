import { useState, useEffect } from 'react';
import {
    FaChartLine, FaDownload, FaCalendarAlt, FaFilter, FaFileExcel,
    FaMoneyBillWave, FaBed, FaUsers, FaClock
} from 'react-icons/fa';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';

const API_BASE = '/api/reportes';

export default function Reportes() {
    const [loading, setLoading] = useState(true);
    const [resumen, setResumen] = useState(null);
    const [reservas, setReservas] = useState([]);
    const [ingresos, setIngresos] = useState([]);

    const [filtros, setFiltros] = useState({
        desde: '',
        hasta: '',
        estado: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const getToken = () => localStorage.getItem('token');

    const loadData = async () => {
        setLoading(true);
        try {
            const headers = { 'Authorization': `Bearer ${getToken()}` };

            const [resumenRes, reservasRes, ingresosRes] = await Promise.all([
                fetch(`${API_BASE}/resumen`, { headers }),
                fetch(`${API_BASE}/reservas`, { headers }),
                fetch(`${API_BASE}/ingresos`, { headers })
            ]);

            if (resumenRes.ok) setResumen(await resumenRes.json());
            if (reservasRes.ok) {
                const data = await reservasRes.json();
                setReservas(Array.isArray(data) ? data : []);
            }
            if (ingresosRes.ok) {
                const data = await ingresosRes.json();
                setIngresos(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const aplicarFiltros = async () => {
        setLoading(true);
        try {
            const headers = { 'Authorization': `Bearer ${getToken()}` };
            const params = new URLSearchParams();
            if (filtros.desde) params.append('desde', filtros.desde);
            if (filtros.hasta) params.append('hasta', filtros.hasta);
            if (filtros.estado) params.append('estado', filtros.estado);

            const [reservasRes, ingresosRes] = await Promise.all([
                fetch(`${API_BASE}/reservas?${params}`, { headers }),
                fetch(`${API_BASE}/ingresos?${params}`, { headers })
            ]);

            setReservas(await reservasRes.json());
            setIngresos(await ingresosRes.json());
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const exportarReservas = async () => {
        const params = new URLSearchParams();
        if (filtros.desde) params.append('desde', filtros.desde);
        if (filtros.hasta) params.append('hasta', filtros.hasta);

        const response = await fetch(`${API_BASE}/exportar/reservas?${params}`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reservas_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const exportarIngresos = async () => {
        const params = new URLSearchParams();
        if (filtros.desde) params.append('desde', filtros.desde);
        if (filtros.hasta) params.append('hasta', filtros.hasta);

        const response = await fetch(`${API_BASE}/exportar/ingresos?${params}`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ingresos_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const estadoColors = {
        'EN_CURSO': '#10b981',
        'CONFIRMADA': '#3b82f6',
        'COMPLETADA': '#6b7280',
        'CANCELADA': '#ef4444',
    };

    const estadoData = Object.entries(
        reservas.reduce((acc, r) => {
            acc[r.estado] = (acc[r.estado] || 0) + 1;
            return acc;
        }, {})
    ).map(([name, value]) => ({ name, value, color: estadoColors[name] || '#94a3b8' }));

    const ingresosTotal = ingresos.reduce((sum, i) => sum + parseFloat(i.monto || 0), 0);

    if (loading && !resumen) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <FaChartLine className="text-amber-400" /> Reportes
                    </h1>
                    <p className="text-slate-400">Análisis y exportación de datos</p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={exportarReservas}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-xl hover:bg-emerald-500/30 transition-colors"
                    >
                        <FaFileExcel /> Exportar Reservas
                    </button>
                    <button
                        onClick={exportarIngresos}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl hover:bg-blue-500/30 transition-colors"
                    >
                        <FaFileExcel /> Exportar Ingresos
                    </button>
                </div>
            </div>

            {/* Filtros */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-4">
                <div className="flex flex-wrap items-end gap-4">
                    <div>
                        <label className="block text-slate-400 text-sm mb-2">Desde</label>
                        <input
                            type="date"
                            value={filtros.desde}
                            onChange={(e) => setFiltros({ ...filtros, desde: e.target.value })}
                            className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-amber-500"
                        />
                    </div>
                    <div>
                        <label className="block text-slate-400 text-sm mb-2">Hasta</label>
                        <input
                            type="date"
                            value={filtros.hasta}
                            onChange={(e) => setFiltros({ ...filtros, hasta: e.target.value })}
                            className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-amber-500"
                        />
                    </div>
                    <div>
                        <label className="block text-slate-400 text-sm mb-2">Estado</label>
                        <select
                            value={filtros.estado}
                            onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
                            className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-amber-500"
                        >
                            <option value="">Todos</option>
                            <option value="EN_CURSO">En Curso</option>
                            <option value="CONFIRMADA">Confirmada</option>
                            <option value="COMPLETADA">Completada</option>
                            <option value="CANCELADA">Cancelada</option>
                        </select>
                    </div>
                    <button
                        onClick={aplicarFiltros}
                        className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-900 rounded-xl hover:bg-amber-400 transition-colors font-medium"
                    >
                        <FaFilter /> Aplicar
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            {resumen && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <SummaryCard icon={<FaBed />} label="Total Reservas" value={resumen.totalReservas} color="blue" />
                    <SummaryCard icon={<FaUsers />} label="Activas" value={resumen.reservasActivas} color="emerald" />
                    <SummaryCard icon={<FaClock />} label="Pagos Pendientes" value={resumen.pagosPendientes} color="amber" />
                    <SummaryCard icon={<FaMoneyBillWave />} label="Ingresos Totales" value={`S/ ${resumen.ingresosTotales?.toFixed(2) || 0}`} color="purple" />
                </div>
            )}

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Ingresos Chart */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <FaMoneyBillWave className="text-emerald-400" /> Ingresos por Período
                    </h3>
                    <div className="mb-2 text-right">
                        <span className="text-slate-400 text-sm">Total: </span>
                        <span className="text-emerald-400 font-bold">S/ {ingresosTotal.toFixed(2)}</span>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={ingresos}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="periodo" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                                    formatter={(value) => [`S/ ${value}`, 'Ingresos']}
                                />
                                <Bar dataKey="monto" fill="#10b981" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Estado Reservas Pie */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <FaBed className="text-blue-400" /> Reservas por Estado
                    </h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={estadoData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    label
                                >
                                    {estadoData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                                />
                                <Legend formatter={(value) => <span style={{ color: '#94a3b8' }}>{value}</span>} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Reservas Table */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-700">
                    <h3 className="text-white font-semibold">Detalle de Reservas ({reservas.length})</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-900">
                            <tr>
                                <th className="px-4 py-3 text-left text-slate-400 text-sm">Código</th>
                                <th className="px-4 py-3 text-left text-slate-400 text-sm">Cliente</th>
                                <th className="px-4 py-3 text-left text-slate-400 text-sm">Habitación</th>
                                <th className="px-4 py-3 text-left text-slate-400 text-sm">Fechas</th>
                                <th className="px-4 py-3 text-left text-slate-400 text-sm">Estado</th>
                                <th className="px-4 py-3 text-right text-slate-400 text-sm">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reservas.slice(0, 20).map((r) => (
                                <tr key={r.id} className="border-t border-slate-800 hover:bg-slate-800/50">
                                    <td className="px-4 py-3 text-amber-400 font-medium">{r.codigoReserva}</td>
                                    <td className="px-4 py-3 text-white">{r.clienteNombre || 'Sin nombre'}</td>
                                    <td className="px-4 py-3 text-slate-300">#{r.habitacionNumero} - {r.habitacionTipo}</td>
                                    <td className="px-4 py-3 text-slate-400 text-sm">{r.fechaInicio} → {r.fechaFin}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-xs ${r.estado === 'EN_CURSO' ? 'bg-emerald-500/20 text-emerald-400' :
                                            r.estado === 'CONFIRMADA' ? 'bg-blue-500/20 text-blue-400' :
                                                r.estado === 'COMPLETADA' ? 'bg-slate-500/20 text-slate-400' :
                                                    'bg-red-500/20 text-red-400'
                                            }`}>{r.estado}</span>
                                    </td>
                                    <td className="px-4 py-3 text-emerald-400 font-bold text-right">S/ {r.total}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {reservas.length > 20 && (
                    <div className="p-4 text-center text-slate-500 text-sm border-t border-slate-800">
                        Mostrando 20 de {reservas.length} reservas. Exporta a CSV para ver todos.
                    </div>
                )}
            </div>
        </div>
    );
}

function SummaryCard({ icon, label, value, color }) {
    const colors = {
        blue: 'from-blue-500/20 to-blue-600/5 border-blue-500/30 text-blue-400',
        emerald: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/30 text-emerald-400',
        amber: 'from-amber-500/20 to-amber-600/5 border-amber-500/30 text-amber-400',
        purple: 'from-purple-500/20 to-purple-600/5 border-purple-500/30 text-purple-400',
    };

    return (
        <div className={`bg-gradient-to-br ${colors[color]} border rounded-2xl p-5`}>
            <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{icon}</span>
            </div>
            <p className="text-slate-400 text-sm">{label}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
        </div>
    );
}
