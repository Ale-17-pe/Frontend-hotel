import { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FaSignOutAlt } from 'react-icons/fa';
import {
    FaBed,
    FaClock,
    FaExpand,
    FaCompress,
    FaPlus,
    FaUser,
    FaExclamationTriangle,
    FaTimes,
    FaCamera,
    FaUpload,
    FaCheck,
    FaMoneyBillWave,
    FaCreditCard,
    FaMobileAlt,
    FaExchangeAlt,
    FaHistory,
    FaBell,
    FaChartLine,
    FaFilter,
    FaSortAmountDown,
    FaDoorOpen,
    FaDoorClosed,
    FaCrown,
    FaThermometerHalf,
    FaWind,
    FaSun,
    FaMoon
} from 'react-icons/fa';
import { WiTime4, WiSunset } from 'react-icons/wi';

export default function MonitorOcupacionPremium() {
    const { getToken } = useAuth();
    const [reservas, setReservas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fullscreen, setFullscreen] = useState(false);
    const [ahora, setAhora] = useState(new Date());
    const [filters, setFilters] = useState({
        urgencia: 'all',
        tipo: 'all',
        planta: 'all'
    });
    const [sortBy, setSortBy] = useState('urgencia');
    const [stats, setStats] = useState({
        total: 0,
        criticas: 0,
        horas: 0,
        dias: 0,
        ingresosHoy: 0
    });
    const [showFilters, setShowFilters] = useState(false);
    const [notifications, setNotifications] = useState([]);

    // Modal de confirmación de checkout (reemplaza el confirm() del navegador)
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);
    const [checkoutReserva, setCheckoutReserva] = useState(null);

    // Extension modal
    const [showExtModal, setShowExtModal] = useState(false);
    const [extReserva, setExtReserva] = useState(null);
    const [extForm, setExtForm] = useState({
        tipo: 'HORAS',
        cantidad: 1,
        metodoPago: 'EFECTIVO',
        evidencia: null,
        notas: ''
    });
    const [extProcesando, setExtProcesando] = useState(false);
    const [extHistory, setExtHistory] = useState([]);

    // Camera modal for extension evidence
    const [showExtCamera, setShowExtCamera] = useState(false);
    const extVideoRef = useRef(null);
    const extStreamRef = useRef(null);
    const extCanvasRef = useRef(null);

    // Weather simulation
    const [weather, setWeather] = useState({
        temp: 22 + Math.floor(Math.random() * 8),
        condition: ['Despejado', 'Parcialmente nublado', 'Soleado'][Math.floor(Math.random() * 3)],
        humidity: 65 + Math.floor(Math.random() * 20)
    });

    const openExtCamera = async () => {
        setShowExtCamera(true);
        try {
            const constraints = {
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                }
            };
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            extStreamRef.current = stream;
            if (extVideoRef.current) {
                extVideoRef.current.srcObject = stream;
                extVideoRef.current.play();
            }
        } catch (err) {
            console.error('Error accessing camera:', err);
            alert('No se pudo acceder a la cámara. Verifique los permisos.');
            setShowExtCamera(false);
        }
    };
    // Abre el modal de confirmación de checkout (sin usar confirm() del navegador)
    const abrirCheckoutModal = (reserva) => {
        setCheckoutReserva(reserva);
        setShowCheckoutModal(true);
    };

    // Ejecuta el checkout (llamado desde el modal)
    const handleCheckout = async () => {
        if (!checkoutReserva) return;
        setShowCheckoutModal(false);

        try {
            const res = await fetch(`/api/reservas/${checkoutReserva.id}/checkout`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });

            if (res.ok) {
                // Mostrar notificación de éxito
                setNotifications(prev => [{
                    id: Date.now(),
                    type: 'success',
                    title: '✅ Check-out Exitoso',
                    message: `Habitación #${checkoutReserva.habitacion?.numero} liberada`,
                    details: 'Estado: En limpieza'
                }, ...prev.slice(0, 4)]);

                loadReservas();
            } else {
                const error = await res.json();
                throw new Error(error.message || 'Error en el check-out');
            }
        } catch (e) {
            setNotifications(prev => [{
                id: Date.now(),
                type: 'error',
                title: '❌ Error',
                message: 'No se pudo procesar el check-out',
                details: e.message
            }, ...prev.slice(0, 4)]);
        } finally {
            setCheckoutReserva(null);
        }
    };

    const captureExtPhoto = () => {
        const video = extVideoRef.current;
        const canvas = extCanvasRef.current;
        if (video && canvas && video.readyState === 4) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');

            // Añadir marca de tiempo y detalles
            ctx.drawImage(video, 0, 0);
            ctx.fillStyle = 'rgba(0,0,0,0.7)';
            ctx.fillRect(0, canvas.height - 60, canvas.width, 60);

            ctx.fillStyle = 'white';
            ctx.font = 'bold 16px Arial';
            ctx.fillText(`Habitación #${extReserva?.habitacion?.numero}`, 20, canvas.height - 35);
            ctx.font = '14px Arial';
            ctx.fillText(`Extensión: ${extForm.cantidad} ${extForm.tipo === 'HORAS' ? 'hora(s)' : 'día(s)'}`, 20, canvas.height - 15);
            ctx.fillText(ahora.toLocaleString(), canvas.width - 200, canvas.height - 15);

            canvas.toBlob((blob) => {
                const fileName = `comprobante_ext_${extReserva?.habitacion?.numero}_${Date.now()}.jpg`;
                const file = new File([blob], fileName, { type: 'image/jpeg' });
                setExtForm({ ...extForm, evidencia: file });
                closeExtCamera();

                // Preview de la imagen capturada
                const url = URL.createObjectURL(blob);
                setExtHistory(prev => [...prev, {
                    id: Date.now(),
                    url,
                    timestamp: new Date(),
                    habitacion: extReserva?.habitacion?.numero
                }]);
            }, 'image/jpeg', 0.85);
        }
    };

    const closeExtCamera = () => {
        if (extStreamRef.current) {
            extStreamRef.current.getTracks().forEach(track => {
                track.stop();
            });
            extStreamRef.current = null;
        }
        setShowExtCamera(false);
    };

    // Precios dinámicos según temporada
    const PRECIOS = {
        SIMPLE: { hora: 15, dia: 100, color: 'blue' },
        DOBLE: { hora: 25, dia: 150, color: 'green' },
        SUITE: { hora: 40, dia: 250, color: 'purple' },
        PREMIUM: { hora: 60, dia: 400, color: 'amber' }
    };

    const calcularCostoExtension = () => {
        if (!extReserva) return 0;
        const tipo = extReserva.habitacion?.tipo?.toUpperCase() || 'SIMPLE';
        const precios = PRECIOS[tipo] || PRECIOS.SIMPLE;

        // Aplicar descuento por cantidad
        let descuento = 0;
        if (extForm.cantidad >= 3 && extForm.tipo === 'HORAS') descuento = 0.1;
        if (extForm.cantidad >= 2 && extForm.tipo === 'DIAS') descuento = 0.15;

        const subtotal = extForm.tipo === 'HORAS'
            ? precios.hora * extForm.cantidad
            : precios.dia * extForm.cantidad;

        return Math.round(subtotal * (1 - descuento));
    };
    const confirmCheckout = (reserva) => {
        // Puedes usar un modal personalizado en lugar de confirm()
        const confirmModal = confirm(
            `¿Hacer CHECK-OUT de habitación #${reserva.habitacion?.numero}?\n\n` +
            `Cliente: ${reserva.cliente?.nombre} ${reserva.cliente?.apellido}\n` +
            `Tiempo restante: ${calcularTiempoRestante(reserva)?.texto || '--:--'}\n\n` +
            `⚠️ El cliente saldrá antes del tiempo pagado.\n` +
            `La habitación pasará a estado LIMPIEZA.`
        );

        if (confirmModal) {
            handleCheckout(reserva);
        }
    };

    const abrirExtModal = async (reserva) => {
        setExtReserva(reserva);
        setExtForm({
            tipo: 'HORAS',
            cantidad: 1,
            metodoPago: 'EFECTIVO',
            evidencia: null,
            notas: ''
        });

        // Cargar historial de extensiones
        try {
            const res = await fetch(`/api/reservas/${reserva.id}/extensiones`, {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (res.ok) {
                const data = await res.json();
                setExtHistory(data);
            }
        } catch (e) {
            console.error('Error cargando historial:', e);
        }

        setShowExtModal(true);
    };

    const confirmarExtension = async () => {
        if (!extReserva) return;
        if (extForm.metodoPago !== 'EFECTIVO' && !extForm.evidencia) {
            alert('Por favor, capture el comprobante de pago');
            return;
        }

        setExtProcesando(true);
        try {
            const formData = new FormData();
            formData.append('tipo', extForm.tipo);
            formData.append('cantidad', extForm.cantidad.toString());
            formData.append('metodoPago', extForm.metodoPago);
            formData.append('notas', extForm.notas);
            if (extForm.evidencia) {
                formData.append('evidencia', extForm.evidencia);
            }

            const res = await fetch(`/api/reservas/${extReserva.id}/extender`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                },
                body: formData
            });

            if (res.ok) {
                const data = await res.json();

                // Mostrar notificación de éxito
                setNotifications(prev => [{
                    id: Date.now(),
                    type: 'success',
                    title: '✅ Extensión Exitosa',
                    message: `Habitación #${extReserva.habitacion?.numero} extendida ${extForm.cantidad} ${extForm.tipo === 'HORAS' ? 'hora(s)' : 'día(s)'}`,
                    details: `Costo: S/ ${calcularCostoExtension()} - ${extForm.metodoPago}`
                }, ...prev.slice(0, 4)]);

                setShowExtModal(false);
                loadReservas();
            } else {
                const error = await res.json();
                throw new Error(error.message || 'Error en la extensión');
            }
        } catch (e) {
            setNotifications(prev => [{
                id: Date.now(),
                type: 'error',
                title: '❌ Error',
                message: 'No se pudo procesar la extensión',
                details: e.message
            }, ...prev.slice(0, 4)]);
        } finally {
            setExtProcesando(false);
        }
    };

    // Actualizar reloj y clima
    useEffect(() => {
        const timer = setInterval(() => {
            setAhora(new Date());
            // Actualizar clima cada 5 minutos
            if (Date.now() % 300000 < 1000) {
                setWeather(prev => ({
                    ...prev,
                    temp: 22 + Math.floor(Math.random() * 8),
                    condition: ['Despejado', 'Parcialmente nublado', 'Soleado'][Math.floor(Math.random() * 3)]
                }));
            }
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Cargar reservas
    useEffect(() => {
        loadReservas();
        const interval = setInterval(loadReservas, 15000); // Refresh cada 15s
        return () => clearInterval(interval);
    }, []);

    const loadReservas = async () => {
        try {
            const res = await fetch('/api/reservas', {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (res.ok) {
                const data = await res.json();
                const activas = data.filter(r => r.estado === 'EN_CURSO');
                setReservas(activas);

                // Calcular estadísticas
                const stats = {
                    total: activas.length,
                    criticas: activas.filter(r => {
                        const t = calcularTiempoRestante(r);
                        return t?.urgencia === 'critical';
                    }).length,
                    horas: activas.filter(r => r.notas?.includes('HORAS')).length,
                    dias: activas.filter(r => !r.notas?.includes('HORAS')).length,
                    ingresosHoy: activas.reduce((sum, r) => sum + (r.totalPagado || 0), 0)
                };
                setStats(stats);

                // Verificar y generar notificaciones automáticas
                checkForNotifications(activas);
            }
        } catch (e) {
            console.error('Error cargando reservas:', e);
        } finally {
            setLoading(false);
        }
    };

    const checkForNotifications = (reservas) => {
        const nuevasNotificaciones = [];
        const now = new Date();

        reservas.forEach(reserva => {
            const tiempo = calcularTiempoRestante(reserva);

            if (tiempo?.urgencia === 'critical' && tiempo.totalHoras < 0.5) {
                nuevasNotificaciones.push({
                    id: Date.now() + Math.random(),
                    type: 'warning',
                    title: '⚠️ Atención Inmediata',
                    message: `Habitación #${reserva.habitacion?.numero} expira en menos de 30 minutos`,
                    habitacion: reserva.habitacion?.numero
                });
            }

            if (tiempo?.checkout) {
                const checkoutTime = new Date(tiempo.checkout);
                const diffHours = (checkoutTime - now) / (1000 * 60 * 60);

                if (diffHours > 0 && diffHours < 1) {
                    nuevasNotificaciones.push({
                        id: Date.now() + Math.random(),
                        type: 'info',
                        title: '🕒 Check-out Próximo',
                        message: `Habitación #${reserva.habitacion?.numero} en ${Math.round(diffHours * 60)} minutos`,
                        habitacion: reserva.habitacion?.numero
                    });
                }
            }
        });

        if (nuevasNotificaciones.length > 0) {
            setNotifications(prev => [...nuevasNotificaciones, ...prev].slice(0, 5));
        }
    };

    const calcularTiempoRestante = (reserva) => {
        if (!reserva.horaCheckin) return null;

        const checkin = new Date(reserva.horaCheckin);
        let duracionMs;

        const esHoras = reserva.notas?.includes('HORAS');
        const horasExtension = reserva.horasExtension || 0;

        if (esHoras) {
            duracionMs = 12 * 60 * 60 * 1000;
        } else {
            const inicio = new Date(reserva.fechaInicio);
            const fin = new Date(reserva.fechaFin);
            const noches = Math.max(1, Math.ceil((fin - inicio) / (24 * 60 * 60 * 1000)));
            duracionMs = noches * 24 * 60 * 60 * 1000;
        }

        duracionMs += horasExtension * 60 * 60 * 1000;
        const checkout = new Date(checkin.getTime() + duracionMs);
        const diff = checkout.getTime() - ahora.getTime();

        if (diff <= 0) {
            const horasExcedidas = Math.abs(Math.floor(diff / (1000 * 60 * 60)));
            return {
                expirado: true,
                texto: 'EXPIRADO',
                detalle: `${horasExcedidas}h excedidas`,
                urgencia: 'expired',
                esHoras,
                checkout: checkout.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
                porcentaje: 0
            };
        }

        const totalHoras = Math.floor(diff / (1000 * 60 * 60));
        const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const segundos = Math.floor((diff % (1000 * 60)) / 1000);

        let urgencia = 'normal';
        if (totalHoras < 1) urgencia = 'critical';
        else if (totalHoras < 2) urgencia = 'warning';
        else if (totalHoras < 4) urgencia = 'attention';

        const porcentaje = Math.max(0, Math.min(100, (diff / duracionMs) * 100));
        const horasExtensionUsadas = horasExtension > 0 ? `+${horasExtension}h` : '';

        return {
            texto: `${String(totalHoras).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`,
            detalle: `${segundos}s ${horasExtensionUsadas}`,
            urgencia,
            totalHoras,
            minutos,
            esHoras,
            diff,
            checkout: checkout.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
            porcentaje,
            horasExtension: horasExtensionUsadas
        };
    };

    // Filtrado y ordenamiento
    const reservasFiltradas = useMemo(() => {
        let filtered = [...reservas];

        // Aplicar filtros
        if (filters.urgencia !== 'all') {
            filtered = filtered.filter(r => {
                const t = calcularTiempoRestante(r);
                return t?.urgencia === filters.urgencia;
            });
        }

        if (filters.tipo !== 'all') {
            filtered = filtered.filter(r => r.habitacion?.tipo === filters.tipo);
        }

        if (filters.planta !== 'all') {
            filtered = filtered.filter(r => {
                const planta = Math.floor(parseInt(r.habitacion?.numero) / 100);
                return planta === parseInt(filters.planta);
            });
        }

        // Aplicar ordenamiento
        filtered.sort((a, b) => {
            const tA = calcularTiempoRestante(a);
            const tB = calcularTiempoRestante(b);

            switch (sortBy) {
                case 'urgencia':
                    const order = { critical: 0, warning: 1, attention: 2, normal: 3, expired: 4 };
                    return (order[tA?.urgencia] || 5) - (order[tB?.urgencia] || 5);
                case 'habitacion':
                    return parseInt(a.habitacion?.numero) - parseInt(b.habitacion?.numero);
                case 'tiempo':
                    return (tA?.diff || 0) - (tB?.diff || 0);
                default:
                    return 0;
            }
        });

        return filtered;
    }, [reservas, filters, sortBy, ahora]);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setFullscreen(true);
        } else {
            document.exitFullscreen();
            setFullscreen(false);
        }
    };

    const urgenciaColors = {
        normal: 'border-emerald-500/50 bg-gradient-to-br from-emerald-900/20 to-slate-900/50',
        attention: 'border-cyan-500/50 bg-gradient-to-br from-cyan-900/20 to-slate-900/50',
        warning: 'border-amber-500/50 bg-gradient-to-br from-amber-900/20 to-slate-900/50',
        critical: 'border-red-500 bg-gradient-to-br from-red-900/30 to-slate-900/50 animate-pulse',
        expired: 'border-red-700/50 bg-gradient-to-br from-red-900/40 to-slate-900/50'
    };

    const urgenciaTextColors = {
        normal: 'text-emerald-400',
        attention: 'text-cyan-400',
        warning: 'text-amber-400',
        critical: 'text-red-400',
        expired: 'text-red-500'
    };

    const getHabitacionColor = (tipo) => {
        const tipoUpper = tipo?.toUpperCase() || 'SIMPLE';
        return PRECIOS[tipoUpper]?.color || 'blue';
    };

    const getPaymentIcon = (metodo) => {
        switch (metodo) {
            case 'EFECTIVO': return <FaMoneyBillWave className="text-green-400" />;
            case 'YAPE': return <FaMobileAlt className="text-purple-400" />;
            case 'PLIN': return <FaMobileAlt className="text-blue-400" />;
            case 'TRANSFERENCIA': return <FaExchangeAlt className="text-cyan-400" />;
            case 'TARJETA': return <FaCreditCard className="text-amber-400" />;
            default: return <FaMoneyBillWave />;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
            {/* Notificaciones flotantes */}
            {notifications.length > 0 && (
                <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
                    {notifications.map(notif => (
                        <div
                            key={notif.id}
                            className={`backdrop-blur-lg border rounded-2xl p-4 shadow-2xl animate-slideIn ${notif.type === 'error'
                                ? 'bg-red-900/90 border-red-500'
                                : notif.type === 'warning'
                                    ? 'bg-amber-900/90 border-amber-500'
                                    : 'bg-emerald-900/90 border-emerald-500'
                                }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <p className="font-bold">{notif.title}</p>
                                    <p className="text-sm opacity-90">{notif.message}</p>
                                    {notif.details && (
                                        <p className="text-xs opacity-75 mt-1">{notif.details}</p>
                                    )}
                                </div>
                                <button
                                    onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
                                    className="ml-2 text-slate-400 hover:text-white"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Barra de estadísticas */}
            <div className="bg-slate-900/50 backdrop-blur-md border-b border-slate-800 py-3 px-8">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <StatCard
                        icon={<FaBed />}
                        value={stats.total}
                        label="Habitaciones"
                        color="amber"
                        subtext={`${stats.horas} horas | ${stats.dias} días`}
                    />
                    <StatCard
                        icon={<FaExclamationTriangle />}
                        value={stats.criticas}
                        label="Urgentes"
                        color="red"
                        subtext="Requieren atención"
                    />
                    <StatCard
                        icon={<FaChartLine />}
                        value={`S/ ${stats.ingresosHoy}`}
                        label="Ingresos hoy"
                        color="emerald"
                        subtext="Total facturado"
                    />
                    <StatCard
                        icon={<FaDoorOpen />}
                        value={120 - stats.total}
                        label="Disponibles"
                        color="blue"
                        subtext="De 120 habitaciones"
                    />
                    <StatCard
                        icon={<WiTime4 className="text-2xl" />}
                        value={ahora.getHours() < 12 ? '🌅 Mañana' : ahora.getHours() < 18 ? '🌞 Tarde' : '🌙 Noche'}
                        label="Momento"
                        color="purple"
                        subtext="Jornada hotelera"
                    />
                </div>
            </div>

            {/* Barra de control */}
            <div className="bg-slate-900/30 border-b border-slate-800/50 py-3 px-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${showFilters
                                ? 'bg-amber-500 text-slate-900'
                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                }`}
                        >
                            <FaFilter />
                            Filtros
                        </button>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white"
                        >
                            <option value="urgencia">Ordenar por urgencia</option>
                            <option value="habitacion">Ordenar por habitación</option>
                            <option value="tiempo">Ordenar por tiempo</option>
                        </select>
                    </div>

                    <div className="text-sm text-slate-400">
                        Actualizado: {ahora.toLocaleTimeString('es-PE', { minute: '2-digit', second: '2-digit' })}
                    </div>
                </div>

                {/* Panel de filtros desplegable */}
                {showFilters && (
                    <div className="mt-4 p-4 bg-slate-800/50 rounded-2xl backdrop-blur-sm">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Estado de tiempo</label>
                                <select
                                    value={filters.urgencia}
                                    onChange={(e) => setFilters({ ...filters, urgencia: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white"
                                >
                                    <option value="all">Todos los estados</option>
                                    <option value="critical">Urgentes (&lt;1h)</option>
                                    <option value="warning">Por expirar (1-2h)</option>
                                    <option value="attention">Atención (2-4h)</option>
                                    <option value="normal">Normales (&gt;4h)</option>
                                    <option value="expired">Expirados</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Tipo de habitación</label>
                                <select
                                    value={filters.tipo}
                                    onChange={(e) => setFilters({ ...filters, tipo: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white"
                                >
                                    <option value="all">Todos los tipos</option>
                                    <option value="SIMPLE">Simple</option>
                                    <option value="DOBLE">Doble</option>
                                    <option value="SUITE">Suite</option>
                                    <option value="PREMIUM">Premium</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Planta</label>
                                <select
                                    value={filters.planta}
                                    onChange={(e) => setFilters({ ...filters, planta: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white"
                                >
                                    <option value="all">Todas las plantas</option>
                                    {[1, 2, 3, 4, 5].map(p => (
                                        <option key={p} value={p}>Planta {p}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                )}
            </div>


            {/* Grid de habitaciones */}
            <div className="p-6 pb-24">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-96">
                        <div className="relative">
                            <div className="w-24 h-24 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                            <div className="absolute inset-0 w-24 h-24 border-4 border-blue-500 border-b-transparent rounded-full animate-spin" style={{ animationDirection: 'reverse' }}></div>
                        </div>
                        <p className="mt-6 text-slate-400 text-lg">Cargando información en tiempo real...</p>
                    </div>
                ) : reservasFiltradas.length === 0 ? (
                    <div className="text-center py-32">
                        <div className="relative inline-block mb-8">
                            <div className="absolute inset-0 bg-emerald-500/10 blur-2xl rounded-full"></div>
                            <FaDoorOpen className="relative text-9xl text-emerald-400" />
                        </div>
                        <p className="text-4xl bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent font-bold mb-4">
                            ¡Hotel disponible!
                        </p>
                        <p className="text-xl text-slate-400">No hay habitaciones ocupadas en este momento</p>
                        <p className="text-slate-500 mt-2">Perfecto para nuevos huéspedes</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 auto-rows-fr">
                        {reservasFiltradas.map((reserva) => {
                            const tiempo = calcularTiempoRestante(reserva);
                            const planta = Math.floor(parseInt(reserva.habitacion?.numero) / 100);
                            const colorTipo = getHabitacionColor(reserva.habitacion?.tipo);

                            return (
                                <div
                                    key={reserva.id}
                                    className={`relative rounded-3xl border-2 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${urgenciaColors[tiempo?.urgencia || 'normal']
                                        }`}
                                >
                                    {/* Indicador de planta */}
                                    <div className="absolute top-4 left-4 z-10">
                                        <div className="px-3 py-1 bg-black/50 backdrop-blur-sm rounded-full text-xs font-medium">
                                            P{planta}
                                        </div>
                                    </div>

                                    {/* Indicador de tipo de habitación */}
                                    <div className="absolute top-4 right-4 z-10">
                                        <div className={`px-3 py-1 bg-${colorTipo}-500/20 backdrop-blur-sm rounded-full text-xs font-medium text-${colorTipo}-400 border border-${colorTipo}-500/30`}>
                                            {reserva.habitacion?.tipo}
                                        </div>
                                    </div>

                                    {/* Contenido */}
                                    <div className="p-5 h-full flex flex-col">
                                        {/* Número de habitación */}
                                        <div className="text-center mb-4 pt-8">
                                            <p className="text-6xl font-bold font-mono text-white drop-shadow-lg">
                                                #{reserva.habitacion?.numero}
                                            </p>
                                            <div className="flex items-center justify-center gap-2 mt-2">
                                                <span className="text-sm text-slate-400">
                                                    {tiempo?.esHoras ? '12 HORAS' : 'POR DÍAS'}
                                                </span>
                                                {tiempo?.horasExtension && (
                                                    <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-1 rounded-full">
                                                        +{tiempo.horasExtension}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Información del cliente */}
                                        <div className="mb-4 p-3 bg-slate-900/50 rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-slate-800 rounded-lg">
                                                    <FaUser className="text-slate-400" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-white truncate">
                                                        {reserva.cliente?.nombre} {reserva.cliente?.apellido}
                                                    </p>
                                                    <p className="text-slate-400 text-sm">
                                                        {reserva.numeroPersonas || '1'} persona(s) •
                                                        Check-in: {new Date(reserva.horaCheckin).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Timer principal */}
                                        <div className="flex-1 flex flex-col justify-center">
                                            <div className="text-center py-4 bg-black/30 rounded-2xl backdrop-blur-sm">
                                                {tiempo?.urgencia === 'critical' && (
                                                    <FaExclamationTriangle className="text-red-400 text-3xl mx-auto mb-3 animate-bounce" />
                                                )}

                                                <p className={`text-4xl font-mono font-bold mb-2 ${urgenciaTextColors[tiempo?.urgencia || 'normal']}`}>
                                                    {tiempo?.texto || '--:--'}
                                                </p>

                                                <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
                                                    <span>{tiempo?.detalle}</span>
                                                    <span className="text-xs">•</span>
                                                    <span>Salida: {tiempo?.checkout || '--:--'}</span>
                                                </div>

                                                {/* Barra de progreso */}
                                                {tiempo?.porcentaje !== undefined && (
                                                    <div className="mt-4 px-2">
                                                        <div className="h-2 bg-slate-800/50 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full ${tiempo.porcentaje > 50
                                                                    ? 'bg-gradient-to-r from-emerald-500 to-cyan-500'
                                                                    : tiempo.porcentaje > 25
                                                                        ? 'bg-gradient-to-r from-amber-500 to-yellow-500'
                                                                        : 'bg-gradient-to-r from-red-500 to-pink-500'
                                                                    }`}
                                                                style={{ width: `${tiempo.porcentaje}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Botones de acción */}
                                        <div className="mt-4 flex gap-2">
                                            <button
                                                onClick={() => abrirExtModal(reserva)}
                                                className="flex-1 py-3 bg-gradient-to-r from-amber-600 to-amber-700 text-white font-bold rounded-xl hover:from-amber-700 hover:to-amber-800 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                                            >
                                                <FaPlus /> Extender
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    abrirCheckoutModal(reserva);
                                                }}
                                                className="px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white font-bold rounded-xl hover:from-red-700 hover:to-red-800 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                                                title="Check-out anticipado"
                                            >
                                                <FaSignOutAlt />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Footer con leyenda */}
            <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-t border-slate-700/50 py-4">
                <div className="flex items-center justify-center gap-6 text-sm flex-wrap px-6">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-2 rounded-full bg-emerald-500"></div>
                        <span className="text-slate-400">Normal (&gt;4h)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-2 rounded-full bg-cyan-500"></div>
                        <span className="text-slate-400">Atención (2-4h)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-2 rounded-full bg-amber-500"></div>
                        <span className="text-slate-400">Por expirar (1-2h)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-2 rounded-full bg-red-500 animate-pulse"></div>
                        <span className="text-slate-400">Urgente (&lt;1h)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-2 rounded-full bg-red-700"></div>
                        <span className="text-slate-400">Expirado</span>
                    </div>
                </div>
            </div>

            {/* Modal de Extensión Premium */}
            {showExtModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowExtModal(false)} />
                    <div className="relative bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700 rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <button
                            onClick={() => setShowExtModal(false)}
                            className="absolute top-6 right-6 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 w-10 h-10 rounded-xl flex items-center justify-center"
                        >
                            <FaTimes className="text-xl" />
                        </button>

                        {/* Header del modal */}
                        <div className="mb-6">
                            <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                                <FaPlus className="text-amber-400" />
                                Extender Habitación <span className="text-amber-400">#{extReserva?.habitacion?.numero}</span>
                            </h3>
                            <p className="text-slate-400">
                                Cliente: {extReserva?.cliente?.nombre} {extReserva?.cliente?.apellido}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Panel izquierdo: Configuración de extensión */}
                            <div>
                                {/* Tipo de extensión */}
                                <div className="mb-6">
                                    <label className="block text-slate-400 text-sm mb-3 font-medium">Tipo de Extensión</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => setExtForm({ ...extForm, tipo: 'HORAS' })}
                                            className={`py-4 rounded-xl font-medium transition-all ${extForm.tipo === 'HORAS'
                                                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 shadow-lg'
                                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                                }`}
                                        >
                                            <div className="flex flex-col items-center">
                                                <WiTime4 className="text-2xl mb-1" />
                                                <span>Por Horas</span>
                                            </div>
                                        </button>
                                        <button
                                            onClick={() => setExtForm({ ...extForm, tipo: 'DIAS' })}
                                            className={`py-4 rounded-xl font-medium transition-all ${extForm.tipo === 'DIAS'
                                                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 shadow-lg'
                                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                                }`}
                                        >
                                            <div className="flex flex-col items-center">
                                                <FaSun className="text-xl mb-1" />
                                                <span>Por Días</span>
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                {/* Cantidad */}
                                <div className="mb-6">
                                    <label className="block text-slate-400 text-sm mb-3 font-medium">
                                        Cantidad de {extForm.tipo === 'HORAS' ? 'horas' : 'días'}
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => setExtForm({ ...extForm, cantidad: Math.max(1, extForm.cantidad - 1) })}
                                            className="w-14 h-14 bg-slate-800 text-white rounded-xl text-2xl hover:bg-slate-700 transition-colors"
                                        >
                                            -
                                        </button>
                                        <div className="flex-1 text-center">
                                            <input
                                                type="number"
                                                min="1"
                                                max={extForm.tipo === 'HORAS' ? '12' : '30'}
                                                value={extForm.cantidad}
                                                onChange={(e) => setExtForm({ ...extForm, cantidad: parseInt(e.target.value) || 1 })}
                                                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-4 text-white text-center text-3xl font-bold"
                                            />
                                            <p className="text-xs text-slate-500 mt-1">
                                                Máximo: {extForm.tipo === 'HORAS' ? '12 horas' : '30 días'}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                const max = extForm.tipo === 'HORAS' ? 12 : 30;
                                                setExtForm({ ...extForm, cantidad: Math.min(max, extForm.cantidad + 1) });
                                            }}
                                            className="w-14 h-14 bg-slate-800 text-white rounded-xl text-2xl hover:bg-slate-700 transition-colors"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                {/* Método de pago */}
                                <div className="mb-6">
                                    <label className="block text-slate-400 text-sm mb-3 font-medium">Método de Pago</label>
                                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                        {['EFECTIVO', 'YAPE', 'PLIN', 'TRANSFERENCIA', 'TARJETA'].map(metodo => (
                                            <button
                                                key={metodo}
                                                onClick={() => setExtForm({ ...extForm, metodoPago: metodo, evidencia: null })}
                                                className={`py-3 rounded-xl flex flex-col items-center justify-center gap-1 ${extForm.metodoPago === metodo
                                                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                                                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                                    }`}
                                            >
                                                {getPaymentIcon(metodo)}
                                                <span className="text-xs">{metodo}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Comprobante */}
                                {extForm.metodoPago !== 'EFECTIVO' && (
                                    <div className="mb-6">
                                        <label className="block text-slate-400 text-sm mb-3 font-medium">
                                            Comprobante de Pago
                                        </label>
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-2 gap-3">
                                                <button
                                                    type="button"
                                                    onClick={openExtCamera}
                                                    className="flex flex-col items-center justify-center gap-2 py-4 bg-slate-800 border-2 border-dashed border-slate-700 rounded-xl text-slate-400 hover:border-amber-500 hover:text-amber-400 transition-all hover:scale-[1.02]"
                                                >
                                                    <FaCamera className="text-2xl" />
                                                    <span className="text-sm">Cámara</span>
                                                </button>
                                                <label className="flex flex-col items-center justify-center gap-2 py-4 bg-slate-800 border-2 border-dashed border-slate-700 rounded-xl text-slate-400 hover:border-blue-500 hover:text-blue-400 cursor-pointer transition-all hover:scale-[1.02]">
                                                    <FaUpload className="text-2xl" />
                                                    <span className="text-sm">Archivo</span>
                                                    <input
                                                        type="file"
                                                        accept="image/*,.pdf"
                                                        onChange={(e) => setExtForm({ ...extForm, evidencia: e.target.files[0] })}
                                                        className="hidden"
                                                    />
                                                </label>
                                            </div>
                                            {extForm.evidencia && (
                                                <div className="p-3 bg-emerald-900/30 border border-emerald-500/30 rounded-xl">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <FaCheck className="text-emerald-400" />
                                                            <span className="text-emerald-300 text-sm">{extForm.evidencia.name}</span>
                                                        </div>
                                                        <span className="text-xs text-slate-400">
                                                            {(extForm.evidencia.size / 1024).toFixed(1)} KB
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Notas adicionales */}
                                <div className="mb-6">
                                    <label className="block text-slate-400 text-sm mb-3 font-medium">Notas adicionales</label>
                                    <textarea
                                        value={extForm.notas}
                                        onChange={(e) => setExtForm({ ...extForm, notas: e.target.value })}
                                        placeholder="Observaciones, detalles del pago, etc."
                                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white h-24 resize-none"
                                        maxLength={500}
                                    />
                                    <p className="text-xs text-slate-500 mt-1">
                                        {extForm.notas.length}/500 caracteres
                                    </p>
                                </div>
                            </div>

                            {/* Panel derecho: Resumen y acciones */}
                            <div>
                                {/* Resumen de costo */}
                                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 mb-6 border border-slate-700">
                                    <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                        <FaMoneyBillWave className="text-amber-400" />
                                        Resumen de Costo
                                    </h4>

                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400">Tipo de habitación:</span>
                                            <span className="font-medium">{extReserva?.habitacion?.tipo}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400">Precio por {extForm.tipo === 'HORAS' ? 'hora' : 'día'}:</span>
                                            <span className="font-medium">
                                                S/ {PRECIOS[extReserva?.habitacion?.tipo?.toUpperCase() || 'SIMPLE']?.[extForm.tipo === 'HORAS' ? 'hora' : 'dia']}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400">Cantidad:</span>
                                            <span className="font-medium">
                                                {extForm.cantidad} {extForm.tipo === 'HORAS' ? 'hora(s)' : 'día(s)'}
                                            </span>
                                        </div>

                                        {extForm.cantidad >= (extForm.tipo === 'HORAS' ? 3 : 2) && (
                                            <div className="flex justify-between items-center text-emerald-400">
                                                <span>Descuento por volumen:</span>
                                                <span className="font-medium">
                                                    {extForm.cantidad >= 3 && extForm.tipo === 'HORAS' ? '10%' : '15%'}
                                                </span>
                                            </div>
                                        )}

                                        <div className="border-t border-slate-700 pt-3 mt-3">
                                            <div className="flex justify-between items-center">
                                                <span className="text-lg text-white">Total a pagar:</span>
                                                <span className="text-3xl font-bold text-amber-400">
                                                    S/ {calcularCostoExtension()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 text-xs text-slate-500">
                                        <p>✅ Precios incluyen todos los servicios</p>
                                        <p>✅ Impuestos incluidos</p>
                                    </div>
                                </div>

                                {/* Historial de extensiones */}
                                {extHistory.length > 0 && (
                                    <div className="bg-slate-800/50 rounded-2xl p-4 mb-6">
                                        <h4 className="text-sm font-bold text-slate-400 mb-3 flex items-center gap-2">
                                            <FaHistory />
                                            Historial de Extensiones
                                        </h4>
                                        <div className="space-y-2 max-h-40 overflow-y-auto">
                                            {extHistory.slice(0, 3).map(ext => (
                                                <div key={ext.id} className="text-xs text-slate-400 p-2 bg-slate-900/50 rounded-lg">
                                                    <div className="flex justify-between">
                                                        <span>+{ext.cantidad} {ext.tipo === 'HORAS' ? 'hora(s)' : 'día(s)'}</span>
                                                        <span>S/ {ext.monto}</span>
                                                    </div>
                                                    <div className="text-slate-500 text-xs">
                                                        {new Date(ext.fecha).toLocaleDateString()} • {ext.metodoPago}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Botones de acción */}
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowExtModal(false)}
                                        className="flex-1 py-4 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={confirmarExtension}
                                        disabled={extProcesando || (extForm.metodoPago !== 'EFECTIVO' && !extForm.evidencia)}
                                        className="flex-1 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 font-bold rounded-xl hover:from-amber-600 hover:to-amber-700 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {extProcesando ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
                                                Procesando...
                                            </>
                                        ) : (
                                            'Confirmar Extensión'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Cámara para Extension */}
            {showExtCamera && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" />
                    <div className="relative bg-gradient-to-br from-slate-900 to-slate-950 rounded-3xl p-6 w-full max-w-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-xl font-bold text-white flex items-center gap-3">
                                <FaCamera className="text-amber-400" />
                                Capturar Comprobante
                            </h4>
                            <button
                                onClick={closeExtCamera}
                                className="text-slate-400 hover:text-white"
                            >
                                <FaTimes className="text-xl" />
                            </button>
                        </div>

                        <div className="relative">
                            <video
                                ref={extVideoRef}
                                autoPlay
                                playsInline
                                className="w-full rounded-2xl border-2 border-slate-700"
                            />
                            <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm rounded-xl p-3">
                                <p className="text-white text-sm">Habitación #{extReserva?.habitacion?.numero}</p>
                                <p className="text-slate-300 text-xs">{extForm.cantidad} {extForm.tipo === 'HORAS' ? 'hora(s)' : 'día(s)'}</p>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={closeExtCamera}
                                className="flex-1 py-4 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={captureExtPhoto}
                                className="flex-1 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 font-bold rounded-xl hover:from-amber-600 hover:to-amber-700 transition-all flex items-center justify-center gap-3"
                            >
                                <FaCamera className="text-xl" />
                                Capturar Foto
                            </button>
                        </div>
                        <canvas ref={extCanvasRef} className="hidden" />

                        <p className="text-center text-slate-500 text-sm mt-4">
                            Asegúrese que el comprobante sea legible y muestre el monto completo
                        </p>
                    </div>
                </div>
            )}

            {/* MODAL CHECKOUT - Reemplaza confirm() del navegador */}
            {showCheckoutModal && checkoutReserva && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCheckoutModal(false)} />
                    <div className="relative bg-gradient-to-br from-slate-900 to-slate-950 border border-red-500/30 rounded-3xl p-8 w-full max-w-md animate-slideIn">
                        {/* Header */}
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaSignOutAlt className="text-3xl text-red-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-white">
                                ¿Hacer Check-Out?
                            </h3>
                            <p className="text-slate-400 mt-2">
                                Habitación <span className="text-amber-400 font-bold">#{checkoutReserva.habitacion?.numero}</span>
                            </p>
                        </div>

                        {/* Info del cliente */}
                        <div className="bg-slate-800/50 rounded-2xl p-4 mb-6">
                            <div className="flex items-center gap-3 mb-3">
                                <FaUser className="text-amber-400" />
                                <div>
                                    <p className="font-bold text-white">
                                        {checkoutReserva.cliente?.nombre} {checkoutReserva.cliente?.apellido}
                                    </p>
                                    <p className="text-slate-400 text-sm">
                                        {checkoutReserva.habitacion?.tipo}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center justify-between text-sm border-t border-slate-700 pt-3">
                                <span className="text-slate-400">Tiempo restante:</span>
                                <span className={`font-bold ${urgenciaTextColors[calcularTiempoRestante(checkoutReserva)?.urgencia || 'normal']}`}>
                                    {calcularTiempoRestante(checkoutReserva)?.texto || '--:--'}
                                </span>
                            </div>
                        </div>

                        {/* Advertencias */}
                        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-6">
                            <p className="text-amber-400 text-sm font-medium mb-2">⚠️ El cliente saldrá antes del tiempo pagado</p>
                            <p className="text-slate-300 text-xs">La habitación pasará a estado <span className="text-blue-400 font-medium">LIMPIEZA</span></p>
                        </div>

                        {/* Botones */}
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowCheckoutModal(false);
                                    setCheckoutReserva(null);
                                }}
                                className="flex-1 py-4 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors font-medium"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleCheckout}
                                className="flex-1 py-4 bg-gradient-to-r from-red-600 to-red-700 text-white font-bold rounded-xl hover:from-red-700 hover:to-red-800 transition-all flex items-center justify-center gap-2"
                            >
                                <FaSignOutAlt /> Confirmar Salida
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Componente de tarjeta de estadística
function StatCard({ icon, value, label, color, subtext }) {
    const colorClasses = {
        amber: 'border-amber-500/30 text-amber-400',
        red: 'border-red-500/30 text-red-400',
        emerald: 'border-emerald-500/30 text-emerald-400',
        blue: 'border-blue-500/30 text-blue-400',
        purple: 'border-purple-500/30 text-purple-400'
    };

    return (
        <div className={`bg-slate-900/40 backdrop-blur-sm border rounded-2xl p-4 ${colorClasses[color]}`}>
            <div className="flex items-center justify-between">
                <div className="text-2xl opacity-60">
                    {icon}
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold">{value}</p>
                    <p className="text-xs text-slate-400">{label}</p>
                </div>
            </div>
            {subtext && (
                <p className="text-xs text-slate-500 mt-2 truncate">{subtext}</p>
            )}
        </div>
    );
}

// Estilos CSS personalizados
const styles = `
@keyframes slideIn {
    from { transform: translateX(100px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
}
.animate-slideIn {
    animation: slideIn 0.3s ease-out;
}
`;

if (typeof document !== 'undefined') {
    const styleSheet = document.createElement("style");
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
}