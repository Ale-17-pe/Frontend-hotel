import { useState, useEffect, useMemo, useRef } from 'react';
import {
    FaBed,
    FaClock,
    FaUser,
    FaExclamationTriangle,
    FaCrown,
    FaCalendarAlt,
    FaDoorOpen,
    FaDoorClosed,
    FaInfoCircle,
    FaPhoneAlt,
    FaSun,
    FaMoon,
    FaWind,
    FaThermometerHalf,
    FaTint,
    FaBell,
    FaConciergeBell,
    FaShower,
    FaWifi,
    FaTv,
    FaCar,
    FaUtensils,
    FaSwimmingPool,
    FaSpa
} from 'react-icons/fa';
import { WiSunset, WiSunrise } from 'react-icons/wi';

// Sistema de realidad aumentada virtual
export default function PantallaPublicaPremium() {
    const [reservas, setReservas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [ahora, setAhora] = useState(new Date());
    const [error, setError] = useState(null);
    const [showLegend, setShowLegend] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid', 'map', 'timeline'
    const [filters, setFilters] = useState({
        tipo: 'all',
        urgencia: 'all',
        planta: 'all'
    });
    const [animationsEnabled, setAnimationsEnabled] = useState(true);
    const [showWeather, setShowWeather] = useState(true);
    const [weatherData, setWeatherData] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const canvasRef = useRef(null);

    // Simulación de datos del hotel
    const hotelInfo = {
        nombre: "Hotel El Silencio & Spa",
        estrellas: 5,
        totalHabitaciones: 120,
        servicios: ['Spa', 'Piscina', 'Restaurante', 'Gimnasio', 'Business Center'],
        contacto: {
            recepcion: '01-234-5678',
            emergencias: '*911',
            concierge: '01-234-5679',
            restaurante: '01-234-5680'
        }
    };

    // Efectos de partículas en fondo
    useEffect(() => {
        if (!canvasRef.current || !animationsEnabled) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        const particles = [];
        const particleCount = 50;

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2 + 0.5,
                speedX: Math.random() * 0.5 - 0.25,
                speedY: Math.random() * 0.5 - 0.25,
                color: `rgba(245, 158, 11, ${Math.random() * 0.3})`
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach(p => {
                p.x += p.speedX;
                p.y += p.speedY;

                if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
                if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();
            });

            requestAnimationFrame(animate);
        };

        animate();

        return () => {
            // Cleanup
        };
    }, [animationsEnabled]);

    // Actualizar reloj con efectos suaves
    useEffect(() => {
        const timer = setInterval(() => {
            setAhora(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Cargar datos
    useEffect(() => {
        loadAllData();
        const interval = setInterval(loadAllData, 10000);
        return () => clearInterval(interval);
    }, []);

    const loadAllData = async () => {
        try {
            // Cargar reservas
            const resReservas = await fetch('/api/reservas/monitor-publico');
            if (resReservas.ok) {
                const data = await resReservas.json();
                const sorted = data.sort((a, b) =>
                    parseInt(a.habitacionNumero) - parseInt(b.habitacionNumero)
                );
                setReservas(sorted);

                // Generar notificaciones automáticas
                generateNotifications(sorted);
            }

            // Simular datos del clima
            const mockWeather = {
                temperature: 22 + Math.floor(Math.random() * 5),
                condition: ['Despejado', 'Parcialmente nublado', 'Soleado'][Math.floor(Math.random() * 3)],
                humidity: 65 + Math.floor(Math.random() * 15),
                sunrise: '06:30',
                sunset: '18:45'
            };
            setWeatherData(mockWeather);

            setError(null);
        } catch (e) {
            console.error('Error:', e);
            setError('Error de conexión');
        } finally {
            setLoading(false);
        }
    };

    const generateNotifications = (reservas) => {
        const nuevasNotificaciones = [];
        const ahora = new Date();

        reservas.forEach(reserva => {
            const tiempo = calcularTiempoRestante(reserva);

            if (tiempo?.urgencia === 'critical' && tiempo.totalHoras < 1) {
                nuevasNotificaciones.push({
                    id: `crit-${reserva.id}`,
                    tipo: 'urgente',
                    mensaje: `Habitación ${reserva.habitacionNumero} expira en menos de 1 hora`,
                    timestamp: ahora,
                    habitacion: reserva.habitacionNumero
                });
            }

            if (tiempo?.checkout) {
                const checkoutTime = new Date();
                const [hours, minutes] = tiempo.checkout.split(':');
                checkoutTime.setHours(hours, minutes, 0);

                // Notificar 30 minutos antes del checkout
                if (checkoutTime - ahora < 30 * 60 * 1000 && checkoutTime - ahora > 0) {
                    nuevasNotificaciones.push({
                        id: `checkout-${reserva.id}`,
                        tipo: 'info',
                        mensaje: `Check-out ${reserva.habitacionNumero} en 30 min`,
                        timestamp: ahora,
                        habitacion: reserva.habitacionNumero
                    });
                }
            }
        });

        setNotifications(prev => {
            const ids = new Set(prev.map(n => n.id));
            const unicas = nuevasNotificaciones.filter(n => !ids.has(n.id));
            return [...prev, ...unicas].slice(-10); // Mantener solo últimas 10
        });
    };

    const calcularTiempoRestante = (reserva) => {
        if (!reserva.horaCheckin) return null;

        const checkin = new Date(reserva.horaCheckin);
        let duracionMs;

        const esHoras = reserva.modalidad === 'horas' || (reserva.notas || '').toUpperCase().includes('HORAS');

        if (esHoras) {
            duracionMs = 12 * 60 * 60 * 1000;
        } else {
            const inicio = new Date(reserva.fechaInicio);
            const fin = new Date(reserva.fechaFin);
            const noches = Math.max(1, Math.ceil((fin - inicio) / (24 * 60 * 60 * 1000)));
            duracionMs = noches * 24 * 60 * 60 * 1000;
        }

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
                diff,
                checkout: checkout.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
            };
        }

        const totalHoras = Math.floor(diff / (1000 * 60 * 60));
        const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const segundos = Math.floor((diff % (1000 * 60)) / 1000);

        let urgencia = 'normal';
        if (totalHoras < 1) urgencia = 'critical';
        else if (totalHoras < 2) urgencia = 'warning';
        else if (totalHoras < 4) urgencia = 'attention';
        else if (totalHoras < 8) urgencia = 'info';

        let texto = '';
        if (totalHoras >= 24) {
            const dias = Math.floor(totalHoras / 24);
            const horasRestantes = totalHoras % 24;
            texto = `${dias}d ${horasRestantes}h`;
        } else if (totalHoras > 0) {
            texto = `${totalHoras}h ${minutos}m`;
        } else {
            texto = `${minutos}m`;
        }

        return {
            texto,
            detalle: totalHoras < 24 ? `${segundos}s` : '',
            urgencia,
            totalHoras,
            minutos,
            esHoras,
            diff,
            checkout: checkout.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
            porcentaje: Math.max(0, Math.min(100, (diff / duracionMs) * 100))
        };
    };

    // Estadísticas avanzadas
    const estadisticas = useMemo(() => {
        const ocupadas = reservas.length;
        const disponibles = hotelInfo.totalHabitaciones - ocupadas;
        const criticas = reservas.filter(r => {
            const t = calcularTiempoRestante(r);
            return t && t.urgencia === 'critical';
        }).length;

        const porHoras = reservas.filter(r => {
            const t = calcularTiempoRestante(r);
            return t && t.esHoras;
        }).length;

        const porDias = ocupadas - porHoras;

        // Calcular ocupación por planta
        const ocupacionPorPlanta = {};
        reservas.forEach(r => {
            const planta = Math.floor(r.habitacionNumero / 100);
            ocupacionPorPlanta[planta] = (ocupacionPorPlanta[planta] || 0) + 1;
        });

        return {
            ocupadas,
            disponibles,
            criticas,
            porHoras,
            porDias,
            ocupacionPorPlanta,
            porcentajeOcupacion: (ocupadas / hotelInfo.totalHabitaciones * 100).toFixed(1)
        };
    }, [reservas, ahora]);

    // Filtrado inteligente
    const reservasFiltradas = useMemo(() => {
        let filtradas = reservas;

        if (filters.urgencia !== 'all') {
            filtradas = filtradas.filter(r => {
                const t = calcularTiempoRestante(r);
                return t?.urgencia === filters.urgencia;
            });
        }

        if (filters.planta !== 'all') {
            filtradas = filtradas.filter(r =>
                Math.floor(r.habitacionNumero / 100) === parseInt(filters.planta)
            );
        }

        return filtradas.sort((a, b) => {
            const tA = calcularTiempoRestante(a);
            const tB = calcularTiempoRestante(b);

            // Ordenar por urgencia primero
            const urgenciaOrder = { critical: 0, warning: 1, attention: 2, info: 3, normal: 4, expired: 5 };
            return (urgenciaOrder[tA?.urgencia] || 6) - (urgenciaOrder[tB?.urgencia] || 6);
        });
    }, [reservas, filters]);

    // Determinar momento del día
    const momentoDelDia = useMemo(() => {
        const hora = ahora.getHours();
        if (hora < 6) return 'noche';
        if (hora < 12) return 'mañana';
        if (hora < 18) return 'tarde';
        return 'noche';
    }, [ahora]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
            {/* Canvas de partículas */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none opacity-30"
            />

            {/* Header futurista */}
            <div className="relative z-10">
                <div className="bg-gradient-to-r from-slate-900/90 via-amber-900/30 to-slate-900/90 backdrop-blur-xl border-b border-amber-500/30 py-4 px-8">
                    <div className="flex items-center justify-between">
                        {/* Logo y nombre */}
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="absolute inset-0 bg-amber-500/20 blur-xl rounded-full"></div>
                                <FaCrown className="relative text-5xl text-amber-400 animate-pulse-slow" />
                            </div>
                            <div>
                                <h1 className="text-5xl font-bold bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
                                    {hotelInfo.nombre}
                                </h1>
                                <div className="flex items-center gap-2 mt-1">
                                    {[...Array(hotelInfo.estrellas)].map((_, i) => (
                                        <FaCrown key={i} className="text-amber-500 text-xs" />
                                    ))}
                                    <span className="text-slate-400 ml-2">• Monitor Inteligente v3.0</span>
                                </div>
                            </div>
                        </div>

                        {/* Panel derecho */}
                        <div className="flex items-center gap-6">
                            {/* Clima */}
                            {showWeather && weatherData && (
                                <div className="bg-slate-800/50 rounded-2xl p-3 border border-slate-700/50">
                                    <div className="flex items-center gap-3">
                                        <FaThermometerHalf className="text-red-400 text-xl" />
                                        <div>
                                            <p className="text-2xl font-bold">{weatherData.temperature}°C</p>
                                            <p className="text-slate-400 text-sm">{weatherData.condition}</p>
                                        </div>
                                        <div className="flex items-center gap-4 ml-4">
                                            <div className="flex items-center gap-1">
                                                <FaTint className="text-blue-400" />
                                                <span className="text-sm">{weatherData.humidity}%</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <WiSunrise className="text-amber-400 text-xl" />
                                                <span className="text-sm">{weatherData.sunrise}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Reloj holográfico */}
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-purple-500/10 blur-lg rounded-2xl"></div>
                                <div className="relative bg-slate-900/80 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50">
                                    <p className="text-6xl font-mono font-bold text-white text-center leading-none">
                                        {ahora.toLocaleTimeString('es-PE', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: false
                                        })}
                                    </p>
                                    <p className="text-slate-300 text-center text-sm mt-2">
                                        {ahora.toLocaleDateString('es-PE', {
                                            weekday: 'long',
                                            day: 'numeric',
                                            month: 'long'
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Barra de control */}
                <div className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 py-3 px-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {/* Modos de vista */}
                            <div className="flex gap-2">
                                {['grid', 'map', 'timeline'].map(mode => (
                                    <button
                                        key={mode}
                                        onClick={() => setViewMode(mode)}
                                        className={`px-4 py-2 rounded-xl transition-all ${viewMode === mode
                                            ? 'bg-amber-600 text-white shadow-lg'
                                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                            }`}
                                    >
                                        {mode === 'grid' ? 'Mosaico' :
                                            mode === 'map' ? 'Mapa 3D' : 'Línea Temporal'}
                                    </button>
                                ))}
                            </div>

                            {/* Filtros */}
                            <select
                                className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white"
                                value={filters.urgencia}
                                onChange={(e) => setFilters({ ...filters, urgencia: e.target.value })}
                            >
                                <option value="all">Todas las habitaciones</option>
                                <option value="critical">Urgentes</option>
                                <option value="warning">Por expirar</option>
                                <option value="normal">Normales</option>
                            </select>

                            <select
                                className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white"
                                value={filters.planta}
                                onChange={(e) => setFilters({ ...filters, planta: e.target.value })}
                            >
                                <option value="all">Todas las plantas</option>
                                {[1, 2, 3, 4, 5].map(p => (
                                    <option key={p} value={p}>Planta {p}</option>
                                ))}
                            </select>
                        </div>

                        {/* Controles */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setAnimationsEnabled(!animationsEnabled)}
                                className={`p-2 rounded-xl ${animationsEnabled
                                    ? 'bg-emerald-600/20 text-emerald-400'
                                    : 'bg-slate-800 text-slate-400'
                                    }`}
                                title={animationsEnabled ? 'Animaciones ON' : 'Animaciones OFF'}
                            >
                                {animationsEnabled ? '⚡' : '⚡'}
                            </button>

                            <button
                                onClick={() => setShowWeather(!showWeather)}
                                className={`p-2 rounded-xl ${showWeather
                                    ? 'bg-blue-600/20 text-blue-400'
                                    : 'bg-slate-800 text-slate-400'
                                    }`}
                            >
                                <FaWind />
                            </button>

                            <button
                                onClick={() => setShowLegend(!showLegend)}
                                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700"
                            >
                                <FaInfoCircle />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Panel de estadísticas avanzadas */}
                <div className="bg-gradient-to-r from-slate-900/60 via-slate-800/40 to-slate-900/60 py-4 px-8 border-b border-slate-800/50">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        <StatCard
                            icon={<FaBed />}
                            value={estadisticas.ocupadas}
                            label="Ocupadas"
                            color="amber"
                            subtext={`${estadisticas.porcentajeOcupacion}% ocupación`}
                        />

                        <StatCard
                            icon={<FaDoorOpen />}
                            value={estadisticas.disponibles}
                            label="Disponibles"
                            color="emerald"
                            subtext="Listas para check-in"
                        />

                        <StatCard
                            icon={<FaExclamationTriangle />}
                            value={estadisticas.criticas}
                            label="Urgentes"
                            color="red"
                            subtext="Requieren atención"
                        />

                        <StatCard
                            icon={<FaClock />}
                            value={estadisticas.porHoras}
                            label="Por horas"
                            color="blue"
                            subtext="Estadía corta"
                        />

                        <StatCard
                            icon={<FaCalendarAlt />}
                            value={estadisticas.porDias}
                            label="Por días"
                            color="purple"
                            subtext="Estadía extendida"
                        />

                        <StatCard
                            icon={<FaUser />}
                            value={Math.floor(estadisticas.ocupadas * 1.8)}
                            label="Huéspedes"
                            color="cyan"
                            subtext="Aproximadamente"
                        />
                    </div>

                    {/* Barra de ocupación */}
                    <div className="mt-4">
                        <div className="flex justify-between text-sm text-slate-400 mb-1">
                            <span>Ocupación del hotel</span>
                            <span>{estadisticas.porcentajeOcupacion}%</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500 transition-all duration-1000"
                                style={{ width: `${estadisticas.porcentajeOcupacion}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contenido principal */}
            <div className="relative z-10 p-8">
                {viewMode === 'grid' ? (
                    <GridView
                        reservas={reservasFiltradas}
                        calcularTiempoRestante={calcularTiempoRestante}
                        loading={loading}
                        error={error}
                        loadAllData={loadAllData}
                    />
                ) : viewMode === 'map' ? (
                    <MapView
                        reservas={reservas}
                        hotelInfo={hotelInfo}
                        calcularTiempoRestante={calcularTiempoRestante}
                    />
                ) : (
                    <TimelineView
                        reservas={reservasFiltrada}
                        ahora={ahora}
                    />
                )}
            </div>

            {/* Notificaciones flotantes */}
            {notifications.length > 0 && (
                <div className="fixed bottom-24 right-8 z-50 space-y-3 max-w-md">
                    {notifications.slice(-3).map(notif => (
                        <div
                            key={notif.id}
                            className={`bg-gradient-to-r ${notif.tipo === 'urgente'
                                    ? 'from-red-900/90 to-red-800/90 border-red-500'
                                    : 'from-blue-900/90 to-slate-800/90 border-blue-500'
                                } backdrop-blur-lg border rounded-2xl p-4 shadow-2xl animate-slideIn`}
                        >
                            <div className="flex items-center gap-3">
                                <FaBell className={notif.tipo === 'urgente' ? 'text-red-400 animate-pulse' : 'text-blue-400'} />
                                <div className="flex-1">
                                    <p className="font-medium">{notif.mensaje}</p>
                                    <p className="text-slate-400 text-sm">
                                        {notif.timestamp.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
                                    className="text-slate-400 hover:text-white"
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Footer inteligente */}
            <div className={`fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-t border-slate-700/50 transition-transform duration-500 ${showLegend ? 'translate-y-0' : 'translate-y-full'
                }`}>
                <div className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                        <div>
                            <h3 className="text-amber-400 font-bold mb-3">Estado de tiempo</h3>
                            <div className="space-y-2">
                                {['normal', 'info', 'attention', 'warning', 'critical', 'expired'].map(estado => (
                                    <div key={estado} className="flex items-center gap-3">
                                        <div className={`w-4 h-4 rounded-full ${estado === 'normal' ? 'bg-emerald-500' :
                                                estado === 'info' ? 'bg-blue-500' :
                                                    estado === 'attention' ? 'bg-cyan-500' :
                                                        estado === 'warning' ? 'bg-amber-500' :
                                                            estado === 'critical' ? 'bg-red-500 animate-pulse' :
                                                                'bg-red-700'
                                            }`}></div>
                                        <span className="text-slate-300 text-sm">
                                            {estado === 'normal' ? 'Más de 8h' :
                                                estado === 'info' ? '4-8h' :
                                                    estado === 'attention' ? '2-4h' :
                                                        estado === 'warning' ? '1-2h' :
                                                            estado === 'critical' ? 'Menos de 1h' :
                                                                'Tiempo excedido'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-amber-400 font-bold mb-3">Servicios activos</h3>
                            <div className="space-y-2">
                                {hotelInfo.servicios.map((serv, i) => (
                                    <div key={i} className="flex items-center gap-2 text-slate-300 text-sm">
                                        {serv === 'Spa' && <FaSpa className="text-pink-400" />}
                                        {serv === 'Piscina' && <FaSwimmingPool className="text-blue-400" />}
                                        {serv === 'Restaurante' && <FaUtensils className="text-emerald-400" />}
                                        {serv}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-amber-400 font-bold mb-3">Contactos</h3>
                            <div className="space-y-2">
                                {Object.entries(hotelInfo.contacto).map(([key, value]) => (
                                    <div key={key} className="flex items-center gap-2 text-slate-300 text-sm">
                                        {key === 'recepcion' && <FaPhoneAlt className="text-amber-400" />}
                                        {key === 'concierge' && <FaConciergeBell className="text-blue-400" />}
                                        <span className="capitalize">{key}:</span>
                                        <span className="font-mono">{value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <h3 className="text-amber-400 font-bold mb-3">Sistema</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-800/50 rounded-xl p-3">
                                    <p className="text-sm text-slate-400">Actualizado</p>
                                    <p className="text-lg font-mono">{ahora.toLocaleTimeString('es-PE', { minute: '2-digit', second: '2-digit' })}</p>
                                </div>
                                <div className="bg-slate-800/50 rounded-xl p-3">
                                    <p className="text-sm text-slate-400">Modo</p>
                                    <p className="text-lg capitalize">{momentoDelDia}</p>
                                </div>
                                <div className="bg-slate-800/50 rounded-xl p-3">
                                    <p className="text-sm text-slate-400">Versión</p>
                                    <p className="text-lg">v3.0</p>
                                </div>
                                <div className="bg-slate-800/50 rounded-xl p-3">
                                    <p className="text-sm text-slate-400">Rendimiento</p>
                                    <p className="text-lg text-emerald-400">Optimo</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Botón de acceso rápido */}
            <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
                <button
                    onClick={() => setShowLegend(!showLegend)}
                    className="p-4 bg-gradient-to-br from-amber-600 to-amber-700 rounded-2xl shadow-2xl hover:scale-110 transition-transform"
                >
                    <FaInfoCircle className="text-2xl" />
                </button>

                {notifications.length > 0 && (
                    <div className="relative">
                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-xs font-bold animate-ping"></div>
                        <button
                            onClick={() => setNotifications([])}
                            className="p-4 bg-gradient-to-br from-red-600 to-red-700 rounded-2xl shadow-2xl hover:scale-110 transition-transform"
                        >
                            <FaBell className="text-2xl" />
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-white text-red-600 rounded-full text-xs flex items-center justify-center">
                                {notifications.length}
                            </span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

// Componentes especializados
function StatCard({ icon, value, label, color, subtext }) {
    const colorClasses = {
        amber: 'text-amber-400 border-amber-500/20',
        emerald: 'text-emerald-400 border-emerald-500/20',
        red: 'text-red-400 border-red-500/20',
        blue: 'text-blue-400 border-blue-500/20',
        purple: 'text-purple-400 border-purple-500/20',
        cyan: 'text-cyan-400 border-cyan-500/20'
    };

    return (
        <div className={`bg-slate-900/50 backdrop-blur-sm border rounded-2xl p-4 ${colorClasses[color]}`}>
            <div className="flex items-center justify-between">
                <div className="text-3xl opacity-50">
                    {icon}
                </div>
                <div className="text-right">
                    <p className="text-3xl font-bold">{value}</p>
                    <p className="text-sm text-slate-400">{label}</p>
                </div>
            </div>
            {subtext && (
                <p className="text-xs text-slate-500 mt-2">{subtext}</p>
            )}
        </div>
    );
}

function GridView({ reservas, calcularTiempoRestante, loading, error, loadAllData }) {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <div className="relative">
                    <div className="w-32 h-32 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 w-32 h-32 border-4 border-blue-500 border-b-transparent rounded-full animate-spin" style={{ animationDirection: 'reverse' }}></div>
                </div>
                <p className="mt-6 text-slate-400 text-xl">Cargando información en tiempo real...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-32">
                <div className="relative inline-block mb-8">
                    <div className="absolute inset-0 bg-red-500/20 blur-2xl rounded-full"></div>
                    <FaExclamationTriangle className="relative text-9xl text-red-400" />
                </div>
                <p className="text-3xl text-red-400 mb-2">{error}</p>
                <p className="text-slate-500 mb-8">Verificando conexión con el servidor</p>
                <button
                    onClick={loadAllData}
                    className="px-8 py-4 bg-gradient-to-r from-amber-600 to-amber-700 rounded-2xl hover:scale-105 transition-transform font-bold"
                >
                    Reintentar conexión
                </button>
            </div>
        );
    }

    if (reservas.length === 0) {
        return (
            <div className="text-center py-32">
                <div className="relative inline-block mb-8">
                    <div className="absolute inset-0 bg-emerald-500/10 blur-2xl rounded-full"></div>
                    <FaDoorOpen className="relative text-9xl text-emerald-400" />
                </div>
                <p className="text-5xl bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent font-bold mb-4">
                    ¡Hotel disponible!
                </p>
                <p className="text-2xl text-slate-400">Todas las habitaciones están listas para nuevos huéspedes</p>
                <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
                    {[FaShower, FaWifi, FaTv, FaCar].map((Icon, i) => (
                        <div key={i} className="bg-slate-800/50 rounded-2xl p-6">
                            <Icon className="text-4xl text-amber-400 mx-auto mb-3" />
                            <p className="text-slate-400">Servicio incluido</p>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6 auto-rows-fr">
            {reservas.map((reserva) => {
                const tiempo = calcularTiempoRestante(reserva);
                return <HabitacionCardPremium key={reserva.id} reserva={reserva} tiempo={tiempo} />;
            })}
        </div>
    );
}

function HabitacionCardPremium({ reserva, tiempo }) {
    const [isHovered, setIsHovered] = useState(false);
    const planta = Math.floor(reserva.habitacionNumero / 100);

    const getUrgencyColor = (urgencia) => {
        switch (urgencia) {
            case 'critical': return 'from-red-900/40 via-red-800/30 to-red-900/40';
            case 'warning': return 'from-amber-900/40 via-amber-800/30 to-amber-900/40';
            case 'attention': return 'from-cyan-900/40 via-cyan-800/30 to-cyan-900/40';
            case 'info': return 'from-blue-900/40 via-blue-800/30 to-blue-900/40';
            case 'expired': return 'from-red-950/50 via-red-900/40 to-red-950/50';
            default: return 'from-emerald-900/40 via-emerald-800/30 to-emerald-900/40';
        }
    };

    return (
        <div
            className={`relative rounded-3xl border-2 overflow-hidden transition-all duration-500 hover:scale-[1.03] hover:shadow-2xl ${tiempo?.urgencia === 'critical' ? 'animate-pulse-slow border-red-500' :
                    tiempo?.urgencia === 'warning' ? 'border-amber-500' :
                        tiempo?.urgencia === 'attention' ? 'border-cyan-500' :
                            tiempo?.urgencia === 'info' ? 'border-blue-500' :
                                tiempo?.urgencia === 'expired' ? 'border-red-700' :
                                    'border-emerald-500'
                }`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Fondo gradiente */}
            <div className={`absolute inset-0 bg-gradient-to-br ${getUrgencyColor(tiempo?.urgencia)}`}></div>

            {/* Contenido */}
            <div className="relative p-5 h-full flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="px-3 py-1 bg-black/30 rounded-full text-sm font-medium backdrop-blur-sm">
                                Planta {planta}
                            </span>
                            <span className="px-3 py-1 bg-black/30 rounded-full text-sm font-medium backdrop-blur-sm">
                                {tiempo?.esHoras ? '12H' : 'POR DÍAS'}
                            </span>
                        </div>
                        <p className="text-6xl font-bold font-mono text-white drop-shadow-lg">
                            {reserva.habitacionNumero}
                        </p>
                        <p className="text-slate-300 text-lg uppercase tracking-wider">
                            {reserva.habitacionTipo}
                        </p>
                    </div>

                    <div className="text-right">
                        <p className="text-sm text-slate-400">Check-out</p>
                        <p className="text-xl font-bold">{tiempo?.checkout || '--:--'}</p>
                    </div>
                </div>

                {/* Timer */}
                <div className="flex-1 flex flex-col justify-center">
                    <div className="text-center py-4 bg-black/20 rounded-2xl backdrop-blur-sm">
                        {tiempo?.urgencia === 'critical' && (
                            <FaExclamationTriangle className="text-red-400 text-3xl mx-auto mb-3 animate-bounce" />
                        )}

                        <p className={`text-4xl font-mono font-bold mb-2 ${tiempo?.urgencia === 'critical' ? 'text-red-400' :
                                tiempo?.urgencia === 'warning' ? 'text-amber-400' :
                                    tiempo?.urgencia === 'attention' ? 'text-cyan-400' :
                                        tiempo?.urgencia === 'info' ? 'text-blue-400' :
                                            tiempo?.urgencia === 'expired' ? 'text-red-500' :
                                                'text-emerald-400'
                            }`}>
                            {tiempo?.texto || '--:--'}
                        </p>

                        <p className="text-slate-400 text-sm uppercase tracking-wider">
                            {tiempo?.expirado ? '⚠️ TIEMPO EXCEDIDO' : 'TIEMPO RESTANTE'}
                        </p>

                        {/* Barra de progreso */}
                        {tiempo?.porcentaje !== undefined && (
                            <div className="mt-4 px-2">
                                <div className="h-2 bg-slate-800/50 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full ${tiempo.porcentaje > 50 ? 'bg-gradient-to-r from-emerald-500 to-cyan-500' :
                                                tiempo.porcentaje > 25 ? 'bg-gradient-to-r from-amber-500 to-yellow-500' :
                                                    'bg-gradient-to-r from-red-500 to-pink-500'
                                            }`}
                                        style={{ width: `${tiempo.porcentaje}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Información del huésped (hover) */}
                {isHovered && reserva.huespedNombre && (
                    <div className="animate-fadeIn mt-4 bg-black/40 rounded-xl p-4 backdrop-blur-sm">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-500/20 rounded-lg">
                                <FaUser className="text-amber-400" />
                            </div>
                            <div className="flex-1">
                                <p className="font-bold truncate">{reserva.huespedNombre}</p>
                                <p className="text-slate-400 text-sm">
                                    {reserva.numeroPersonas || '1'} persona(s) •
                                    {reserva.pais ? ` ${reserva.pais}` : ' Nacional'}
                                </p>
                            </div>
                        </div>

                        {reserva.notas && (
                            <p className="text-sm text-slate-300 italic mt-3 border-t border-white/10 pt-3">
                                "{reserva.notas}"
                            </p>
                        )}
                    </div>
                )}

                {/* Servicios de la habitación */}
                <div className="flex justify-center gap-3 mt-4 opacity-50">
                    <FaWifi className="text-slate-400" />
                    <FaTv className="text-slate-400" />
                    <FaShower className="text-slate-400" />
                    {reserva.habitacionTipo?.includes('Suite') && <FaSpa className="text-amber-400" />}
                </div>
            </div>
        </div>
    );
}

function MapView({ reservas, hotelInfo, calcularTiempoRestante }) {
    // Vista simplificada del mapa del hotel
    const plantas = [1, 2, 3, 4, 5];

    return (
        <div className="bg-slate-900/50 rounded-3xl p-8 border border-slate-700/50">
            <h2 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-amber-400 to-cyan-400 bg-clip-text text-transparent">
                Mapa 3D del Hotel
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {plantas.map(planta => {
                    const habitacionesPlanta = reservas.filter(r =>
                        Math.floor(r.habitacionNumero / 100) === planta
                    );

                    return (
                        <div key={planta} className="bg-slate-900/70 rounded-2xl p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold text-amber-400">Planta {planta}</h3>
                                <div className="text-right">
                                    <p className="text-3xl font-bold">{habitacionesPlanta.length}</p>
                                    <p className="text-slate-400 text-sm">ocupadas</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 gap-3">
                                {Array.from({ length: 20 }, (_, i) => {
                                    const numHabitacion = planta * 100 + i + 1;
                                    const reserva = habitacionesPlanta.find(r =>
                                        r.habitacionNumero === numHabitacion.toString()
                                    );
                                    const tiempo = reserva ? calcularTiempoRestante(reserva) : null;

                                    return (
                                        <div
                                            key={i}
                                            className={`aspect-square rounded-xl flex items-center justify-center text-sm font-bold transition-all ${reserva
                                                    ? tiempo?.urgencia === 'critical'
                                                        ? 'bg-gradient-to-br from-red-600 to-red-700 animate-pulse'
                                                        : tiempo?.urgencia === 'warning'
                                                            ? 'bg-gradient-to-br from-amber-600 to-amber-700'
                                                            : 'bg-gradient-to-br from-blue-600 to-blue-700'
                                                    : 'bg-slate-800 hover:bg-slate-700'
                                                }`}
                                            title={reserva ? `Habitación ${numHabitacion}` : 'Disponible'}
                                        >
                                            {numHabitacion}
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-6 pt-4 border-t border-slate-800">
                                <div className="flex justify-between text-sm text-slate-400">
                                    <span>Disponibles: {20 - habitacionesPlanta.length}</span>
                                    <span>Ocupadas: {habitacionesPlanta.length}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-12 grid grid-cols-4 gap-4">
                <div className="col-span-2 bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6">
                    <h4 className="text-lg font-bold mb-4">Leyenda del mapa</h4>
                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { color: 'bg-slate-800', label: 'Disponible' },
                            { color: 'bg-blue-600', label: 'Ocupada' },
                            { color: 'bg-amber-600', label: 'Por expirar' },
                            { color: 'bg-red-600', label: 'Urgente' }
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3">
                                <div className={`w-6 h-6 rounded-lg ${item.color}`}></div>
                                <span className="text-slate-300">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="col-span-2 bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6">
                    <h4 className="text-lg font-bold mb-4">Servicios por planta</h4>
                    <div className="space-y-3">
                        {[
                            { planta: 1, servicios: ['Recepción', 'Restaurante', 'Business Center'] },
                            { planta: 2, servicios: ['Sala de conferencias', 'Bar'] },
                            { planta: 5, servicios: ['Spa', 'Piscina', 'Gimnasio'] }
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3">
                                <span className="text-amber-400 font-bold">P{item.planta}</span>
                                <span className="text-slate-400">{item.servicios.join(', ')}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function TimelineView({ reservas, ahora }) {
    // Vista de línea temporal para próximos check-outs
    const proximasHoras = Array.from({ length: 12 }, (_, i) => {
        const hora = new Date(ahora);
        hora.setHours(hora.getHours() + i);
        return hora;
    });

    return (
        <div className="bg-slate-900/50 rounded-3xl p-8 border border-slate-700/50">
            <h2 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Línea Temporal - Próximas Salidas
            </h2>

            <div className="relative h-32 mb-16">
                {/* Línea de tiempo */}
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-800 transform -translate-y-1/2"></div>

                {proximasHoras.map((hora, i) => {
                    const reservasEnEstaHora = reservas.filter(r => {
                        // Simulación de checkouts próximos
                        const checkin = new Date(r.horaCheckin);
                        const checkout = new Date(checkin.getTime() + (r.modalidad === 'horas' ? 12 : 24) * 60 * 60 * 1000);
                        return Math.abs(checkout - hora) < 30 * 60 * 1000; // ±30 minutos
                    });

                    return (
                        <div key={i} className="absolute top-1/2" style={{ left: `${(i / 11) * 100}%` }}>
                            <div className="transform -translate-x-1/2 -translate-y-1/2">
                                <div className="text-center mb-12">
                                    <p className="text-sm text-slate-400">{hora.getHours()}:00</p>
                                    {reservasEnEstaHora.length > 0 && (
                                        <div className="mt-2">
                                            <div className="bg-amber-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                                                {reservasEnEstaHora.length}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {/* Marcador actual */}
                <div className="absolute top-1/2 left-0 transform -translate-y-1/2">
                    <div className="w-4 h-4 bg-emerald-500 rounded-full animate-ping"></div>
                    <div className="w-4 h-4 bg-emerald-500 rounded-full absolute top-0"></div>
                    <div className="text-emerald-400 font-bold mt-6">AHORA</div>
                </div>
            </div>

            {/* Lista de próximos check-outs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reservas.slice(0, 6).map((reserva, i) => (
                    <div key={i} className="bg-slate-800/50 rounded-2xl p-5">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="text-3xl font-bold text-amber-400">{reserva.habitacionNumero}</div>
                                <div>
                                    <p className="font-bold">{reserva.huespedNombre?.split(' ')[0] || 'Huésped'}</p>
                                    <p className="text-slate-400 text-sm">{reserva.habitacionTipo}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-bold">14:30</div>
                                <div className="text-slate-400 text-sm">check-out</div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <FaUser className="text-slate-400" />
                                <span className="text-sm">{reserva.numeroPersonas || 1} persona(s)</span>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-sm ${i < 2 ? 'bg-red-500/20 text-red-400' :
                                    i < 4 ? 'bg-amber-500/20 text-amber-400' :
                                        'bg-blue-500/20 text-blue-400'
                                }`}>
                                {i < 2 ? 'Próximo' : i < 4 ? 'En 2h' : 'En 4h+'}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Estilos CSS personalizados
const styles = `
@keyframes pulse-slow {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
}
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}
@keyframes slideIn {
    from { transform: translateX(100px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
}
.animate-pulse-slow {
    animation: pulse-slow 2s ease-in-out infinite;
}
.animate-fadeIn {
    animation: fadeIn 0.3s ease-out;
}
.animate-slideIn {
    animation: slideIn 0.5s ease-out;
}
`;

if (typeof document !== 'undefined') {
    const styleSheet = document.createElement("style");
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
}