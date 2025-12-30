import { useState, useEffect } from 'react';
import {
    FaMoneyCheckAlt, FaCheck, FaTimes, FaEye, FaClock, FaUser,
    FaBed, FaSearch, FaFileImage, FaCheckCircle, FaTimesCircle
} from 'react-icons/fa';

const API_BASE = '/api/pagos';

export default function VerificarPagos() {
    const [pagos, setPagos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEvidencia, setShowEvidencia] = useState(null);
    const [showRechazo, setShowRechazo] = useState(null);
    const [motivoRechazo, setMotivoRechazo] = useState('');
    const [filter, setFilter] = useState('pendientes'); // pendientes, todos

    useEffect(() => {
        loadPagos();
    }, [filter]);

    const getToken = () => localStorage.getItem('token');

    const loadPagos = async () => {
        setLoading(true);
        try {
            const endpoint = filter === 'pendientes' ? '/pendientes' : '';
            const response = await fetch(`${API_BASE}${endpoint}`, {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (!response.ok) throw new Error('Error al cargar pagos');
            const data = await response.json();
            setPagos(data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAprobar = async (id) => {
        try {
            const response = await fetch(`${API_BASE}/${id}/aprobar`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (!response.ok) throw new Error('Error al aprobar');
            loadPagos();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleRechazar = async () => {
        if (!motivoRechazo.trim()) {
            alert('Debes ingresar un motivo de rechazo');
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/${showRechazo.id}/rechazar?motivo=${encodeURIComponent(motivoRechazo)}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (!response.ok) throw new Error('Error al rechazar');
            setShowRechazo(null);
            setMotivoRechazo('');
            loadPagos();
        } catch (error) {
            alert(error.message);
        }
    };

    const metodoPagoColors = {
        'EFECTIVO': 'bg-emerald-500/20 text-emerald-400',
        'YAPE': 'bg-purple-500/20 text-purple-400',
        'PLIN': 'bg-cyan-500/20 text-cyan-400',
        'TRANSFERENCIA': 'bg-blue-500/20 text-blue-400',
    };

    const estadoColors = {
        'PENDIENTE_VERIFICACION': 'bg-amber-500/20 text-amber-400',
        'VERIFICADO': 'bg-emerald-500/20 text-emerald-400',
        'RECHAZADO': 'bg-red-500/20 text-red-400',
    };

    const estadoIcons = {
        'PENDIENTE_VERIFICACION': <FaClock className="text-amber-400" />,
        'VERIFICADO': <FaCheckCircle className="text-emerald-400" />,
        'RECHAZADO': <FaTimesCircle className="text-red-400" />,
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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <FaMoneyCheckAlt className="text-amber-400" /> Verificar Pagos
                    </h1>
                    <p className="text-slate-400">{pagos.length} pagos {filter === 'pendientes' ? 'pendientes' : 'en total'}</p>
                </div>

                {/* Filter */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setFilter('pendientes')}
                        className={`px-4 py-2 rounded-xl transition-colors ${filter === 'pendientes'
                            ? 'bg-amber-500 text-slate-900'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                            }`}
                    >
                        Pendientes
                    </button>
                    <button
                        onClick={() => setFilter('todos')}
                        className={`px-4 py-2 rounded-xl transition-colors ${filter === 'todos'
                            ? 'bg-amber-500 text-slate-900'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                            }`}
                    >
                        Todos
                    </button>
                </div>
            </div>

            {/* Pagos List */}
            <div className="space-y-4">
                {pagos.map((pago) => (
                    <div
                        key={pago.id}
                        className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5"
                    >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            {/* Info */}
                            <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${metodoPagoColors[pago.metodoPago]}`}>
                                        {pago.metodoPago}
                                    </span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${estadoColors[pago.estadoPago]}`}>
                                        {estadoIcons[pago.estadoPago]}
                                        {pago.estadoPago.replace('_', ' ')}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                    <div>
                                        <p className="text-slate-500">Reserva</p>
                                        <p className="text-white font-medium">{pago.codigoReserva}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Cliente</p>
                                        <p className="text-white">{pago.clienteNombre || 'Sin nombre'}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Habitación</p>
                                        <p className="text-white">#{pago.habitacionNumero}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Monto</p>
                                        <p className="text-emerald-400 font-bold text-lg">S/ {pago.monto}</p>
                                    </div>
                                </div>

                                {pago.motivoRechazo && (
                                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-2 text-sm">
                                        <span className="text-red-400">Rechazado: </span>
                                        <span className="text-slate-300">{pago.motivoRechazo}</span>
                                    </div>
                                )}

                                {pago.verificadoPor && (
                                    <p className="text-slate-500 text-xs">
                                        Verificado por: {pago.verificadoPor} • {new Date(pago.fechaVerificacion).toLocaleString()}
                                    </p>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                                {pago.evidenciaUrl && (
                                    <button
                                        onClick={() => setShowEvidencia(pago)}
                                        className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 text-purple-400 rounded-xl hover:bg-purple-500/30 transition-colors"
                                    >
                                        <FaFileImage /> Ver
                                    </button>
                                )}

                                {pago.estadoPago === 'PENDIENTE_VERIFICACION' && (
                                    <>
                                        <button
                                            onClick={() => handleAprobar(pago.id)}
                                            className="flex items-center gap-2 px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-xl hover:bg-emerald-500/30 transition-colors"
                                        >
                                            <FaCheck /> Aprobar
                                        </button>
                                        <button
                                            onClick={() => setShowRechazo(pago)}
                                            className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500/30 transition-colors"
                                        >
                                            <FaTimes /> Rechazar
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {pagos.length === 0 && (
                <div className="text-center py-12 bg-slate-800/50 border border-slate-700 rounded-2xl">
                    <FaCheckCircle className="text-4xl text-emerald-400 mx-auto mb-4" />
                    <p className="text-white font-medium">No hay pagos pendientes</p>
                    <p className="text-slate-500">Todos los pagos han sido verificados</p>
                </div>
            )}

            {/* Modal Evidencia */}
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
                                        {showEvidencia.codigoReserva} • {showEvidencia.metodoPago}
                                    </p>
                                </div>
                                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm font-bold">
                                    S/ {showEvidencia.monto}
                                </span>
                            </div>

                            <img
                                src={`/${showEvidencia.evidenciaUrl}`}
                                alt="Evidencia de pago"
                                className="max-w-full max-h-[70vh] rounded-xl object-contain mx-auto"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%231e293b" width="100" height="100"/><text x="50" y="50" text-anchor="middle" dy="0.3em" fill="%2394a3b8" font-size="12">Sin imagen</text></svg>';
                                }}
                            />

                            {showEvidencia.estadoPago === 'PENDIENTE_VERIFICACION' && (
                                <div className="flex gap-3 mt-4">
                                    <button
                                        onClick={() => { handleAprobar(showEvidencia.id); setShowEvidencia(null); }}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors"
                                    >
                                        <FaCheck /> Aprobar Pago
                                    </button>
                                    <button
                                        onClick={() => { setShowRechazo(showEvidencia); setShowEvidencia(null); }}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                                    >
                                        <FaTimes /> Rechazar
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Rechazo */}
            {showRechazo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setShowRechazo(null)} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md">
                        <h3 className="text-xl font-bold text-white mb-4">Rechazar Pago</h3>

                        <p className="text-slate-400 mb-4">
                            Reserva: <span className="text-white">{showRechazo.codigoReserva}</span> •
                            Monto: <span className="text-emerald-400">S/ {showRechazo.monto}</span>
                        </p>

                        <div className="mb-4">
                            <label className="block text-slate-400 text-sm mb-2">Motivo del rechazo *</label>
                            <textarea
                                value={motivoRechazo}
                                onChange={(e) => setMotivoRechazo(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500"
                                rows={3}
                                placeholder="Ej: Imagen borrosa, monto incorrecto..."
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => { setShowRechazo(null); setMotivoRechazo(''); }}
                                className="flex-1 px-4 py-3 bg-slate-700 text-white rounded-xl hover:bg-slate-600"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleRechazar}
                                className="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600"
                            >
                                Confirmar Rechazo
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
