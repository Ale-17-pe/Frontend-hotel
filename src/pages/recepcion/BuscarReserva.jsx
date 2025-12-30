import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    FaSearch, FaUser, FaBed, FaCalendarAlt, FaMoneyBillWave,
    FaCheck, FaTimes, FaClock, FaSignInAlt, FaSignOutAlt,
    FaUpload, FaCheckCircle, FaQrcode, FaCamera
} from 'react-icons/fa';
import QrScanner from 'qr-scanner';

export default function BuscarReserva() {
    const { getToken } = useAuth();
    const [busqueda, setBusqueda] = useState('');
    const [reserva, setReserva] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [mensaje, setMensaje] = useState(null);

    // Modal de pago
    const [showPagoModal, setShowPagoModal] = useState(false);
    const [pagoData, setPagoData] = useState({
        monto: 0,
        metodoPago: 'EFECTIVO',
        evidencia: null
    });
    const [procesando, setProcesando] = useState(false);

    // QR Scanner
    const [showScanner, setShowScanner] = useState(false);
    const videoRef = useRef(null);
    const scannerRef = useRef(null);

    // Camera Modal para captura de foto
    const [showCameraModal, setShowCameraModal] = useState(false);
    const camVideoRef = useRef(null);
    const streamRef = useRef(null);
    const canvasRef = useRef(null);

    // Abrir cámara para foto
    const openCamera = async () => {
        setShowCameraModal(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            streamRef.current = stream;
            if (camVideoRef.current) {
                camVideoRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error('Error al acceder a la cámara:', err);
            alert('No se pudo acceder a la cámara. Por favor usa "Subir archivo".');
            setShowCameraModal(false);
        }
    };

    // Capturar foto
    const capturePhoto = () => {
        const video = camVideoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d').drawImage(video, 0, 0);
            canvas.toBlob((blob) => {
                const file = new File([blob], 'comprobante_' + Date.now() + '.jpg', { type: 'image/jpeg' });
                setPagoData({ ...pagoData, evidencia: file });
                closeCamera();
            }, 'image/jpeg', 0.9);
        }
    };

    // Cerrar cámara
    const closeCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setShowCameraModal(false);
    };

    // Scanner lifecycle
    useEffect(() => {
        if (showScanner && videoRef.current) {
            scannerRef.current = new QrScanner(
                videoRef.current,
                result => handleQrResult(result.data),
                {
                    returnDetailedScanResult: true,
                    highlightScanRegion: true,
                    highlightCodeOutline: true,
                }
            );
            scannerRef.current.start();
        }

        return () => {
            if (scannerRef.current) {
                scannerRef.current.stop();
                scannerRef.current.destroy();
                scannerRef.current = null;
            }
        };
    }, [showScanner]);

    const handleQrResult = (code) => {
        setBusqueda(code);
        setShowScanner(false);
        // Auto-buscar
        buscarReservaPorCodigo(code);
    };

    const buscarReservaPorCodigo = async (codigo) => {
        setLoading(true);
        setError(null);
        setReserva(null);

        try {
            const res = await fetch(`/api/reservas/codigo/${codigo}`, {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });

            if (res.ok) {
                const data = await res.json();
                setReserva(data);
            } else {
                setError('Reserva no encontrada');
            }
        } catch (e) {
            setError('Error de conexión');
        } finally {
            setLoading(false);
        }
    };

    const buscarReserva = async () => {
        if (!busqueda.trim()) return;
        setLoading(true);
        setError(null);
        setReserva(null);

        try {
            // Intentar buscar por código
            const res = await fetch(`/api/reservas/codigo/${busqueda}`, {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });

            if (res.ok) {
                const data = await res.json();
                setReserva(data);
            } else {
                setError('Reserva no encontrada');
            }
        } catch (e) {
            setError('Error de conexión');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckin = async () => {
        if (!reserva) return;
        setProcesando(true);
        setMensaje(null);

        try {
            const res = await fetch(`/api/reservas/${reserva.id}/checkin`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });

            if (res.ok) {
                const data = await res.json();
                setReserva(data);
                setMensaje({ tipo: 'success', texto: '✅ Check-In realizado exitosamente' });
            } else {
                const data = await res.json();
                setMensaje({ tipo: 'error', texto: data.message || 'Error al hacer check-in' });
            }
        } catch (e) {
            setMensaje({ tipo: 'error', texto: 'Error de conexión' });
        } finally {
            setProcesando(false);
        }
    };

    const handleCheckout = async () => {
        if (!reserva) return;
        setProcesando(true);
        setMensaje(null);

        try {
            const res = await fetch(`/api/reservas/${reserva.id}/checkout`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });

            if (res.ok) {
                const data = await res.json();
                setReserva(data);
                setMensaje({ tipo: 'success', texto: '✅ Check-Out realizado exitosamente' });
            } else {
                const data = await res.json();
                setMensaje({ tipo: 'error', texto: data.message || 'Error al hacer check-out' });
            }
        } catch (e) {
            setMensaje({ tipo: 'error', texto: 'Error de conexión' });
        } finally {
            setProcesando(false);
        }
    };

    const handleRegistrarPago = async () => {
        if (!reserva) return;
        setProcesando(true);

        try {
            const formData = new FormData();
            formData.append('reservaId', reserva.id);
            formData.append('monto', pagoData.monto);
            formData.append('metodoPago', pagoData.metodoPago);
            if (pagoData.evidencia) {
                formData.append('evidencia', pagoData.evidencia);
            }

            const res = await fetch('/api/pagos/registrar', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getToken()}` },
                body: formData
            });

            if (res.ok) {
                setMensaje({ tipo: 'success', texto: '✅ Pago registrado exitosamente' });
                setShowPagoModal(false);
                // Recargar reserva
                buscarReserva();
            } else {
                const data = await res.json();
                setMensaje({ tipo: 'error', texto: data.message || 'Error al registrar pago' });
            }
        } catch (e) {
            setMensaje({ tipo: 'error', texto: 'Error de conexión' });
        } finally {
            setProcesando(false);
        }
    };

    const calcularSaldoPendiente = () => {
        if (!reserva) return 0;
        const totalPagado = reserva.pagos?.reduce((sum, p) =>
            p.estadoPago === 'VERIFICADO' ? sum + p.monto : sum, 0) || 0;
        return reserva.total - totalPagado;
    };

    const estadoColors = {
        'PENDIENTE': 'bg-amber-500/20 text-amber-400',
        'CONFIRMADA': 'bg-emerald-500/20 text-emerald-400',
        'EN_CURSO': 'bg-blue-500/20 text-blue-400',
        'COMPLETADA': 'bg-slate-500/20 text-slate-400',
        'CANCELADA': 'bg-red-500/20 text-red-400',
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <FaSearch className="text-amber-400" /> Buscar Reserva
                </h1>
                <p className="text-slate-400">Busca por código de reserva o DNI del cliente</p>
            </div>

            {/* Buscador */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 relative">
                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value.toUpperCase())}
                            onKeyDown={(e) => e.key === 'Enter' && buscarReserva()}
                            placeholder="Código de reserva o DNI..."
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-amber-500"
                        />
                    </div>
                    <button
                        onClick={() => setShowScanner(true)}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-400 transition-colors"
                    >
                        <FaQrcode className="text-xl" /> Escanear QR
                    </button>
                    <button
                        onClick={buscarReserva}
                        disabled={loading}
                        className="px-6 py-3 bg-amber-500 text-slate-900 font-semibold rounded-xl hover:bg-amber-400 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Buscando...' : 'Buscar'}
                    </button>
                </div>
            </div>

            {/* Mensaje */}
            {mensaje && (
                <div className={`px-4 py-3 rounded-xl ${mensaje.tipo === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                    {mensaje.texto}
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-6 text-center">
                    <FaTimes className="text-red-400 text-4xl mx-auto mb-2" />
                    <p className="text-red-400">{error}</p>
                </div>
            )}

            {/* Resultado */}
            {reserva && (
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden">
                    {/* Header de reserva */}
                    <div className="bg-slate-900/50 p-6 border-b border-slate-700">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="text-slate-500 text-sm">Código de Reserva</p>
                                <p className="text-2xl font-bold text-amber-400 font-mono">{reserva.codigoReserva}</p>
                            </div>
                            <span className={`px-4 py-2 rounded-full font-medium ${estadoColors[reserva.estado]}`}>
                                {reserva.estado}
                            </span>
                        </div>
                    </div>

                    {/* Info */}
                    <div className="p-6 grid md:grid-cols-2 gap-6">
                        {/* Cliente */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <FaUser className="text-amber-400" /> Cliente
                            </h3>
                            <div className="bg-slate-900/50 rounded-xl p-4 space-y-2">
                                <p className="text-white font-medium">
                                    {reserva.cliente?.nombre} {reserva.cliente?.apellido}
                                </p>
                                <p className="text-slate-400 text-sm">DNI: {reserva.cliente?.dni}</p>
                                {reserva.cliente?.telefono && (
                                    <p className="text-slate-400 text-sm">Tel: {reserva.cliente?.telefono}</p>
                                )}
                            </div>
                        </div>

                        {/* Habitación */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <FaBed className="text-amber-400" /> Habitación
                            </h3>
                            <div className="bg-slate-900/50 rounded-xl p-4 space-y-2">
                                <p className="text-white font-medium">
                                    {reserva.habitacion?.tipo} #{reserva.habitacion?.numero}
                                </p>
                                <p className="text-slate-400 text-sm">
                                    S/ {reserva.habitacion?.precio} / noche
                                </p>
                            </div>
                        </div>

                        {/* Fechas */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <FaCalendarAlt className="text-amber-400" /> Fechas
                            </h3>
                            <div className="bg-slate-900/50 rounded-xl p-4 space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Entrada:</span>
                                    <span className="text-white">{reserva.fechaInicio}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Salida:</span>
                                    <span className="text-white">{reserva.fechaFin}</span>
                                </div>
                                {reserva.horaCheckin && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Check-in:</span>
                                        <span className="text-emerald-400">
                                            {new Date(reserva.horaCheckin).toLocaleTimeString()}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Pagos */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <FaMoneyBillWave className="text-amber-400" /> Pagos
                            </h3>
                            <div className="bg-slate-900/50 rounded-xl p-4 space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Total:</span>
                                    <span className="text-white font-bold">S/ {reserva.total}</span>
                                </div>
                                {reserva.pagos?.map((pago, i) => (
                                    <div key={i} className="flex justify-between text-sm">
                                        <span className="text-slate-500">
                                            {pago.metodoPago} {pago.estadoPago === 'VERIFICADO' ? '✓' : '⏳'}
                                        </span>
                                        <span className={pago.estadoPago === 'VERIFICADO' ? 'text-emerald-400' : 'text-amber-400'}>
                                            S/ {pago.monto}
                                        </span>
                                    </div>
                                ))}
                                {calcularSaldoPendiente() > 0 && (
                                    <div className="flex justify-between pt-2 border-t border-slate-700">
                                        <span className="text-red-400 font-medium">Saldo Pendiente:</span>
                                        <span className="text-red-400 font-bold">S/ {calcularSaldoPendiente()}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Acciones */}
                    <div className="p-6 bg-slate-900/50 border-t border-slate-700">
                        <div className="flex flex-wrap gap-3">
                            {/* Registrar Pago */}
                            {calcularSaldoPendiente() > 0 && (
                                <button
                                    onClick={() => {
                                        setPagoData({ ...pagoData, monto: calcularSaldoPendiente() });
                                        setShowPagoModal(true);
                                    }}
                                    className="flex items-center gap-2 px-4 py-3 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600"
                                >
                                    <FaMoneyBillWave /> Registrar Pago (S/ {calcularSaldoPendiente()})
                                </button>
                            )}

                            {/* Check-In */}
                            {reserva.estado === 'CONFIRMADA' && calcularSaldoPendiente() === 0 && (
                                <button
                                    onClick={handleCheckin}
                                    disabled={procesando}
                                    className="flex items-center gap-2 px-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50"
                                >
                                    <FaSignInAlt /> Hacer Check-In
                                </button>
                            )}

                            {/* Check-Out */}
                            {reserva.estado === 'EN_CURSO' && (
                                <button
                                    onClick={handleCheckout}
                                    disabled={procesando}
                                    className="flex items-center gap-2 px-4 py-3 bg-purple-500 text-white rounded-xl hover:bg-purple-600 disabled:opacity-50"
                                >
                                    <FaSignOutAlt /> Hacer Check-Out
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Pago */}
            {showPagoModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setShowPagoModal(false)} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md">
                        <h3 className="text-xl font-bold text-white mb-4">Registrar Pago</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Monto</label>
                                <input
                                    type="number"
                                    value={pagoData.monto}
                                    onChange={(e) => setPagoData({ ...pagoData, monto: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Método de Pago</label>
                                <select
                                    value={pagoData.metodoPago}
                                    onChange={(e) => setPagoData({ ...pagoData, metodoPago: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                >
                                    <option value="EFECTIVO">Efectivo</option>
                                    <option value="YAPE">Yape</option>
                                    <option value="PLIN">Plin</option>
                                    <option value="TRANSFERENCIA">Transferencia</option>
                                </select>
                            </div>

                            {pagoData.metodoPago !== 'EFECTIVO' && (
                                <div>
                                    <label className="block text-slate-400 text-sm mb-2">
                                        Comprobante de pago {pagoData.evidencia && '✅'}
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {/* Opción Cámara - abre cámara real */}
                                        <button
                                            type="button"
                                            onClick={openCamera}
                                            className="flex flex-col items-center justify-center gap-2 py-4 bg-slate-800 border border-dashed border-slate-600 rounded-xl text-slate-400 hover:border-amber-500 hover:text-amber-400 transition-colors"
                                        >
                                            <FaCamera className="text-xl" />
                                            <span className="text-xs">Cámara</span>
                                        </button>
                                        {/* Opción Archivo */}
                                        <label className="flex flex-col items-center justify-center gap-2 py-4 bg-slate-800 border border-dashed border-slate-600 rounded-xl text-slate-400 hover:border-blue-500 hover:text-blue-400 cursor-pointer transition-colors">
                                            <FaUpload className="text-xl" />
                                            <span className="text-xs">Archivo</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setPagoData({ ...pagoData, evidencia: e.target.files[0] })}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                    {pagoData.evidencia && (
                                        <p className="text-xs text-emerald-400 mt-2 text-center">
                                            📎 {pagoData.evidencia.name}
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setShowPagoModal(false)}
                                    className="flex-1 px-4 py-3 bg-slate-700 text-white rounded-xl"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleRegistrarPago}
                                    disabled={procesando}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-500 text-white rounded-xl disabled:opacity-50"
                                >
                                    <FaCheckCircle /> {procesando ? 'Procesando...' : 'Registrar'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Scanner QR */}
            {showScanner && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80" onClick={() => setShowScanner(false)} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md">
                        <button
                            onClick={() => setShowScanner(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white z-10"
                        >
                            <FaTimes className="text-xl" />
                        </button>

                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <FaCamera className="text-amber-400" /> Escanear QR del Cliente
                        </h3>

                        <div className="relative bg-black rounded-xl overflow-hidden mb-4">
                            <video
                                ref={videoRef}
                                className="w-full aspect-square object-cover"
                            />
                            <div className="absolute inset-0 border-4 border-amber-400/50 rounded-xl pointer-events-none">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-amber-400 rounded-lg" />
                            </div>
                        </div>

                        <p className="text-center text-slate-400 text-sm">
                            Apunta la cámara al código QR del cliente
                        </p>
                    </div>
                </div>
            )}

            {/* Modal Cámara para Comprobante */}
            {showCameraModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/90" onClick={closeCamera} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-lg">
                        <button
                            onClick={closeCamera}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white z-10"
                        >
                            <FaTimes className="text-xl" />
                        </button>

                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <FaCamera className="text-amber-400" /> Tomar Foto del Comprobante
                        </h3>

                        <div className="relative bg-black rounded-xl overflow-hidden mb-4">
                            <video
                                ref={camVideoRef}
                                autoPlay
                                playsInline
                                className="w-full aspect-video object-cover"
                            />
                        </div>

                        <canvas ref={canvasRef} className="hidden" />

                        <div className="flex gap-3">
                            <button
                                onClick={closeCamera}
                                className="flex-1 px-4 py-3 bg-slate-700 text-white rounded-xl"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={capturePhoto}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-amber-500 text-slate-900 font-bold rounded-xl hover:bg-amber-400"
                            >
                                <FaCamera /> Capturar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}


