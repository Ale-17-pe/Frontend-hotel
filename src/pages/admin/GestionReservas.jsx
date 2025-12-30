import { useState, useEffect } from 'react';
import { reservasApi } from '../../services/api';
import {
    FaCalendarCheck, FaSearch, FaSignInAlt, FaSignOutAlt,
    FaUser, FaBed, FaClock, FaMoneyBillWave, FaEye, FaImage, FaTimes, FaFileImage,
    FaIdCard, FaCheckCircle, FaTimesCircle, FaHourglassHalf
} from 'react-icons/fa';

export default function GestionReservas() {
    const [reservas, setReservas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtro, setFiltro] = useState('TODOS');
    const [busqueda, setBusqueda] = useState('');
    const [selectedReserva, setSelectedReserva] = useState(null);
    const [showEvidencia, setShowEvidencia] = useState(null);

    useEffect(() => {
        loadReservas();
    }, []);

    const loadReservas = async () => {
        try {
            const response = await reservasApi.listar();
            setReservas(response.data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckin = async (id) => {
        if (!confirm('¿Confirmar check-in de esta reserva?')) return;
        try {
            await reservasApi.checkin(id);
            loadReservas();
        } catch (error) {
            alert(error.response?.data?.message || 'Error al hacer check-in');
        }
    };

    const handleCheckout = async (id) => {
        if (!confirm('¿Confirmar check-out de esta reserva?')) return;
        try {
            await reservasApi.checkout(id);
            loadReservas();
        } catch (error) {
            alert(error.response?.data?.message || 'Error al hacer check-out');
        }
    };

    const filteredReservas = reservas
        .filter(r => filtro === 'TODOS' || r.estado === filtro)
        .filter(r =>
            r.codigoReserva?.toLowerCase().includes(busqueda.toLowerCase()) ||
            r.cliente?.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
            r.cliente?.dni?.includes(busqueda) ||
            r.habitacion?.numero?.includes(busqueda)
        );

    const estadoColors = {
        'PENDIENTE': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
        'CONFIRMADA': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        'EN_CURSO': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        'ACTIVA': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        'COMPLETADA': 'bg-slate-500/20 text-slate-400 border-slate-500/30',
        'CANCELADA': 'bg-red-500/20 text-red-400 border-red-500/30',
    };

    const metodoPagoColors = {
        'Efectivo': 'bg-emerald-500/20 text-emerald-400',
        'Yape': 'bg-purple-500/20 text-purple-400',
        'Plin': 'bg-cyan-500/20 text-cyan-400',
        'Transferencia': 'bg-blue-500/20 text-blue-400',
    };

    const estadoPagoIcons = {
        'VERIFICADO': <FaCheckCircle className="text-emerald-400" />,
        'RECHAZADO': <FaTimesCircle className="text-red-400" />,
        'PENDIENTE_VERIFICACION': <FaHourglassHalf className="text-amber-400" />,
    };

    // Obtener primer pago de la reserva
    const getPrimerPago = (reserva) => reserva.pagos?.[0] || null;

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
            <div>
                <h1 className="text-2xl font-bold text-white">Gestión de Reservas</h1>
                <p className="text-slate-400">{reservas.length} reservas en el sistema</p>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Buscar por código, cliente, DNI o habitación..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                </div>

                <div className="flex gap-2 flex-wrap">
                    {['TODOS', 'CONFIRMADA', 'EN_CURSO', 'COMPLETADA', 'CANCELADA'].map((estado) => (
                        <button
                            key={estado}
                            onClick={() => setFiltro(estado)}
                            className={`px-4 py-2 rounded-xl font-medium transition-all ${filtro === estado
                                ? 'bg-amber-500 text-slate-900'
                                : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                                }`}
                        >
                            {estado === 'TODOS' ? 'Todos' : estado.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {/* Reservas Grid */}
            <div className="grid gap-4">
                {filteredReservas.map((reserva) => {
                    const pago = getPrimerPago(reserva);
                    return (
                        <div
                            key={reserva.id}
                            className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 hover:border-slate-600 transition-colors"
                        >
                            <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
                                {/* Info Principal */}
                                <div className="flex flex-wrap gap-6">
                                    {/* Código */}
                                    <div>
                                        <p className="text-slate-500 text-xs mb-1">Código</p>
                                        <p className="text-white font-bold text-lg">{reserva.codigoReserva || `#${reserva.id}`}</p>
                                    </div>

                                    {/* Cliente con DNI */}
                                    <div>
                                        <p className="text-slate-500 text-xs mb-1">Cliente</p>
                                        <div className="flex items-center gap-2">
                                            <FaUser className="text-amber-400" />
                                            <span className="text-white">{reserva.cliente?.nombre} {reserva.cliente?.apellido}</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-slate-400 text-xs mt-0.5">
                                            <FaIdCard /> {reserva.cliente?.dni || 'N/A'}
                                        </div>
                                    </div>

                                    {/* Habitación */}
                                    <div>
                                        <p className="text-slate-500 text-xs mb-1">Habitación</p>
                                        <div className="flex items-center gap-2">
                                            <FaBed className="text-blue-400" />
                                            <span className="text-white">#{reserva.habitacion?.numero} - {reserva.habitacion?.tipo}</span>
                                        </div>
                                        <p className="text-amber-400 text-xs mt-0.5">S/ {reserva.habitacion?.precio}/noche</p>
                                    </div>

                                    {/* Fechas */}
                                    <div>
                                        <p className="text-slate-500 text-xs mb-1">Fechas</p>
                                        <div className="flex items-center gap-2">
                                            <FaClock className="text-purple-400" />
                                            <span className="text-white">{reserva.fechaInicio} → {reserva.fechaFin}</span>
                                        </div>
                                    </div>

                                    {/* Total + Método Pago */}
                                    <div>
                                        <p className="text-slate-500 text-xs mb-1">Total</p>
                                        <div className="flex items-center gap-2">
                                            <FaMoneyBillWave className="text-emerald-400" />
                                            <span className="text-emerald-400 font-bold">S/ {reserva.total}</span>
                                        </div>
                                        {pago && (
                                            <div className="flex items-center gap-1 mt-1">
                                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${metodoPagoColors[pago.metodoPago] || 'bg-slate-500/20 text-slate-400'}`}>
                                                    {pago.metodoPago}
                                                </span>
                                                {estadoPagoIcons[pago.estadoPago]}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Estado y Acciones */}
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${estadoColors[reserva.estado] || estadoColors['PENDIENTE']}`}>
                                        {reserva.estado?.replace('_', ' ')}
                                    </span>

                                    {/* Ver Evidencia de Pago */}
                                    {pago?.evidenciaUrl && (
                                        <button
                                            onClick={() => setShowEvidencia({ ...reserva, pago })}
                                            className="flex items-center gap-2 px-3 py-2 bg-purple-500/20 text-purple-400 rounded-xl hover:bg-purple-500/30 transition-colors"
                                            title="Ver evidencia de pago"
                                        >
                                            <FaFileImage /> Evidencia
                                        </button>
                                    )}

                                    {/* Ver Detalles */}
                                    <button
                                        onClick={() => setSelectedReserva(reserva)}
                                        className="flex items-center gap-2 px-3 py-2 bg-slate-700 text-white rounded-xl hover:bg-slate-600 transition-colors"
                                    >
                                        <FaEye /> Ver
                                    </button>

                                    {/* Check-in */}
                                    {reserva.estado === 'CONFIRMADA' && (
                                        <button
                                            onClick={() => handleCheckin(reserva.id)}
                                            className="flex items-center gap-2 px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-xl hover:bg-emerald-500/30 transition-colors"
                                        >
                                            <FaSignInAlt /> Check-in
                                        </button>
                                    )}

                                    {/* Check-out */}
                                    {(reserva.estado === 'EN_CURSO' || reserva.estado === 'ACTIVA') && (
                                        <button
                                            onClick={() => handleCheckout(reserva.id)}
                                            className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl hover:bg-blue-500/30 transition-colors"
                                        >
                                            <FaSignOutAlt /> Check-out
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredReservas.length === 0 && (
                <div className="text-center py-12 bg-slate-800/50 border border-slate-700 rounded-2xl">
                    <FaCalendarCheck className="text-4xl text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-500">No se encontraron reservas</p>
                </div>
            )}

            {/* Modal Detalles Completo */}
            {selectedReserva && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setSelectedReserva(null)} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <button
                            onClick={() => setSelectedReserva(null)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white"
                        >
                            <FaTimes className="text-xl" />
                        </button>

                        <h3 className="text-xl font-bold text-white mb-4">Detalles de Reserva</h3>

                        <div className="space-y-4">
                            {/* Info General */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-800 rounded-xl p-3">
                                    <p className="text-slate-500 text-xs">Código</p>
                                    <p className="text-amber-400 font-bold text-lg">{selectedReserva.codigoReserva}</p>
                                </div>
                                <div className="bg-slate-800 rounded-xl p-3">
                                    <p className="text-slate-500 text-xs">Estado</p>
                                    <span className={`inline-block px-2 py-1 rounded text-sm font-medium ${estadoColors[selectedReserva.estado]}`}>
                                        {selectedReserva.estado?.replace('_', ' ')}
                                    </span>
                                </div>
                            </div>

                            {/* Cliente */}
                            <div className="bg-slate-800 rounded-xl p-4">
                                <p className="text-slate-500 text-xs mb-2 flex items-center gap-2"><FaUser /> Cliente</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-white font-medium">{selectedReserva.cliente?.nombre} {selectedReserva.cliente?.apellido}</p>
                                        <p className="text-slate-400 text-sm flex items-center gap-1"><FaIdCard /> DNI: {selectedReserva.cliente?.dni}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-slate-400 text-sm">{selectedReserva.cliente?.email}</p>
                                        <p className="text-slate-400 text-sm">{selectedReserva.cliente?.telefono || 'Sin teléfono'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Habitación con imagen */}
                            <div className="bg-slate-800 rounded-xl p-4">
                                <p className="text-slate-500 text-xs mb-2 flex items-center gap-2"><FaBed /> Habitación</p>
                                <div className="flex gap-4">
                                    {selectedReserva.habitacion?.imagenUrl && (
                                        <img
                                            src={`/api/${selectedReserva.habitacion.imagenUrl}`}
                                            alt="Habitación"
                                            className="w-24 h-24 rounded-lg object-cover"
                                            onError={(e) => { e.target.style.display = 'none'; }}
                                        />
                                    )}
                                    <div>
                                        <p className="text-white font-bold text-lg">#{selectedReserva.habitacion?.numero}</p>
                                        <p className="text-slate-300">{selectedReserva.habitacion?.tipo}</p>
                                        <p className="text-amber-400 font-medium">S/ {selectedReserva.habitacion?.precio} / noche</p>
                                    </div>
                                </div>
                            </div>

                            {/* Fechas */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-800 rounded-xl p-3">
                                    <p className="text-slate-500 text-xs">Fecha Inicio</p>
                                    <p className="text-white">{selectedReserva.fechaInicio}</p>
                                    {selectedReserva.horaCheckin && (
                                        <p className="text-emerald-400 text-xs">Check-in: {new Date(selectedReserva.horaCheckin).toLocaleTimeString()}</p>
                                    )}
                                </div>
                                <div className="bg-slate-800 rounded-xl p-3">
                                    <p className="text-slate-500 text-xs">Fecha Fin</p>
                                    <p className="text-white">{selectedReserva.fechaFin}</p>
                                    {selectedReserva.horaCheckout && (
                                        <p className="text-blue-400 text-xs">Check-out: {new Date(selectedReserva.horaCheckout).toLocaleTimeString()}</p>
                                    )}
                                </div>
                            </div>

                            {/* Pagos */}
                            <div className="bg-slate-800 rounded-xl p-4">
                                <p className="text-slate-500 text-xs mb-3 flex items-center gap-2"><FaMoneyBillWave /> Pagos</p>
                                {selectedReserva.pagos?.length > 0 ? (
                                    <div className="space-y-3">
                                        {selectedReserva.pagos.map((pago, idx) => (
                                            <div key={idx} className="bg-slate-900 rounded-lg p-3 flex items-center justify-between">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className={`px-2 py-0.5 rounded text-sm font-medium ${metodoPagoColors[pago.metodoPago] || 'bg-slate-500/20 text-slate-400'}`}>
                                                            {pago.metodoPago}
                                                        </span>
                                                        {estadoPagoIcons[pago.estadoPago]}
                                                        <span className="text-slate-400 text-xs">{pago.estadoPago?.replace('_', ' ')}</span>
                                                    </div>
                                                    <p className="text-slate-400 text-xs mt-1">
                                                        {pago.fechaPago && new Date(pago.fechaPago).toLocaleString()}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-emerald-400 font-bold text-lg">S/ {pago.monto}</p>
                                                    {pago.evidenciaUrl && (
                                                        <button
                                                            onClick={() => { setSelectedReserva(null); setShowEvidencia({ ...selectedReserva, pago }); }}
                                                            className="text-purple-400 text-xs hover:underline flex items-center gap-1"
                                                        >
                                                            <FaFileImage /> Ver evidencia
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-slate-500">Sin pagos registrados</p>
                                )}
                                {/* Extensión - si hay horas agregadas */}
                                {selectedReserva.horasExtension > 0 && (
                                    <div className="mt-3 pt-3 border-t border-amber-500/30 bg-amber-500/10 rounded-xl p-3">
                                        <p className="text-amber-400 text-xs mb-2 font-medium">⏰ Extensión de Estadía</p>
                                        <div className="flex justify-between">
                                            <span className="text-slate-300">Horas agregadas:</span>
                                            <span className="text-amber-400 font-bold">+{selectedReserva.horasExtension}h</span>
                                        </div>
                                        <div className="flex justify-between mt-1">
                                            <span className="text-slate-300">Costo extensión:</span>
                                            <span className="text-amber-400 font-bold">S/ {selectedReserva.costoExtension || 0}</span>
                                        </div>
                                    </div>
                                )}
                                <div className="mt-3 pt-3 border-t border-slate-700 flex justify-between">
                                    <span className="text-white font-medium">Total Reserva</span>
                                    <span className="text-emerald-400 font-bold text-xl">
                                        S/ {(parseFloat(selectedReserva.total || 0) + parseFloat(selectedReserva.costoExtension || 0)).toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            {/* Notas */}
                            {selectedReserva.notas && (
                                <div className="bg-slate-800 rounded-xl p-3">
                                    <p className="text-slate-500 text-xs mb-1">Notas</p>
                                    <p className="text-slate-300">{selectedReserva.notas}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Evidencia de Pago */}
            {showEvidencia && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80" onClick={() => setShowEvidencia(null)} />
                    <div className="relative max-w-4xl max-h-[90vh]">
                        <button
                            onClick={() => setShowEvidencia(null)}
                            className="absolute -top-10 right-0 text-white hover:text-amber-400 transition-colors"
                        >
                            <FaTimes className="text-2xl" />
                        </button>

                        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-white font-bold">Evidencia de Pago</h3>
                                    <p className="text-slate-400 text-sm">
                                        Reserva: {showEvidencia.codigoReserva} | {showEvidencia.pago?.metodoPago}
                                    </p>
                                    <p className="text-slate-500 text-xs">
                                        {showEvidencia.pago?.fechaPago && new Date(showEvidencia.pago.fechaPago).toLocaleString()}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm">
                                        S/ {showEvidencia.pago?.monto}
                                    </span>
                                    <div className="mt-1 flex items-center gap-1 justify-end">
                                        {estadoPagoIcons[showEvidencia.pago?.estadoPago]}
                                        <span className="text-xs text-slate-400">{showEvidencia.pago?.estadoPago?.replace('_', ' ')}</span>
                                    </div>
                                </div>
                            </div>

                            <img
                                src={`/${showEvidencia.pago?.evidenciaUrl}`}
                                alt="Evidencia de pago"
                                className="max-w-full max-h-[70vh] rounded-xl object-contain mx-auto"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%231e293b" width="100" height="100"/><text x="50" y="50" text-anchor="middle" dy="0.3em" fill="%2394a3b8" font-size="12">Sin imagen</text></svg>';
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
