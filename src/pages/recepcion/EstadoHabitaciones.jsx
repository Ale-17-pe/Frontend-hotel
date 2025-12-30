import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    FaBed,
    FaCheckCircle,
    FaTimesCircle,
    FaBroom,
    FaWrench,
    FaSearch,
    FaDoorOpen,
    FaDoorClosed,
    FaEye,
    FaEyeSlash,
    FaFilter,
    FaSort,
    FaCrown,
    FaUsers,
    FaUser,
    FaStar,
    FaClock,
    FaCalendarAlt,
    FaHistory,
    FaChartBar,
    FaCog,
    FaSync,
    FaExpand,
    FaCompress,
    FaInfoCircle,
    FaExclamationTriangle
} from 'react-icons/fa';

export default function EstadoHabitacionesPremium() {
    const { getToken } = useAuth();
    const [habitaciones, setHabitaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        estado: 'TODAS',
        tipo: 'TODOS',
        planta: 'TODAS',
        precio: 'TODOS'
    });
    const [sortBy, setSortBy] = useState('numero');
    const [viewMode, setViewMode] = useState('grid'); // 'grid', 'list', 'map'
    const [showFilters, setShowFilters] = useState(true);
    const [fullscreen, setFullscreen] = useState(false);
    const [selectedHabitacion, setSelectedHabitacion] = useState(null);
    const [estadisticas, setEstadisticas] = useState(null);
    const [ultimaActualizacion, setUltimaActualizacion] = useState(null);

    // Configuración de estados
    const estadoConfig = {
        'DISPONIBLE': {
            icon: FaDoorOpen,
            color: 'from-emerald-500/20 to-emerald-600/10',
            border: 'border-emerald-500/40',
            text: 'text-emerald-400',
            bg: 'bg-emerald-500/10',
            label: 'Disponible',
            descripcion: 'Lista para check-in inmediato'
        },
        'OCUPADA': {
            icon: FaDoorClosed,
            color: 'from-red-500/20 to-red-600/10',
            border: 'border-red-500/40',
            text: 'text-red-400',
            bg: 'bg-red-500/10',
            label: 'Ocupada',
            descripcion: 'Con huésped activo'
        },
        'LIMPIEZA': {
            icon: FaBroom,
            color: 'from-amber-500/20 to-amber-600/10',
            border: 'border-amber-500/40',
            text: 'text-amber-400',
            bg: 'bg-amber-500/10',
            label: 'Limpieza',
            descripcion: 'En proceso de aseo'
        },
        'MANTENIMIENTO': {
            icon: FaWrench,
            color: 'from-purple-500/20 to-purple-600/10',
            border: 'border-purple-500/40',
            text: 'text-purple-400',
            bg: 'bg-purple-500/10',
            label: 'Mantenimiento',
            descripcion: 'En reparación o mejora'
        },
        'RESERVADA': {
            icon: FaCalendarAlt,
            color: 'from-blue-500/20 to-blue-600/10',
            border: 'border-blue-500/40',
            text: 'text-blue-400',
            bg: 'bg-blue-500/10',
            label: 'Reservada',
            descripcion: 'Check-in programado'
        },
    };

    // Tipos de habitación con características
    const tipoConfig = {
        'SUITE': {
            color: 'from-amber-500/30 to-yellow-500/20',
            icon: FaCrown,
            precio: 250,
            capacidad: 3,
            servicios: ['Jacuzzi', 'TV 55"', 'Mini-bar', 'Vista panorámica']
        },
        'MATRIMONIAL': {
            color: 'from-pink-500/30 to-rose-500/20',
            icon: FaStar,
            precio: 150,
            capacidad: 2,
            servicios: ['Cama King', 'TV 43"', 'Caja fuerte']
        },
        'DOBLE': {
            color: 'from-blue-500/30 to-cyan-500/20',
            icon: FaUsers,
            precio: 120,
            capacidad: 2,
            servicios: ['2 camas twin', 'TV 40"', 'Escritorio']
        },
        'SIMPLE': {
            color: 'from-slate-500/30 to-gray-500/20',
            icon: FaUser,
            precio: 80,
            capacidad: 1,
            servicios: ['Cama individual', 'TV 32"']
        },
    };

    const plantas = [1, 2, 3, 4, 5];
    const rangosPrecio = [
        { label: 'Económico', max: 100 },
        { label: 'Estándar', min: 101, max: 180 },
        { label: 'Premium', min: 181 }
    ];

    useEffect(() => {
        loadHabitaciones();
        const interval = setInterval(loadHabitaciones, 30000); // Actualizar cada 30s
        return () => clearInterval(interval);
    }, []);

    const loadHabitaciones = async () => {
        try {
            const res = await fetch('/api/habitaciones', {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (res.ok) {
                const data = await res.json();
                setHabitaciones(data);

                // Calcular estadísticas
                calcularEstadisticas(data);
                setUltimaActualizacion(new Date());
            }
        } catch (error) {
            console.error('Error cargando habitaciones:', error);
        } finally {
            setLoading(false);
        }
    };

    const calcularEstadisticas = (data) => {
        const total = data.length;
        const porEstado = data.reduce((acc, h) => {
            acc[h.estado] = (acc[h.estado] || 0) + 1;
            return acc;
        }, {});

        const porTipo = data.reduce((acc, h) => {
            acc[h.tipo] = (acc[h.tipo] || 0) + 1;
            return acc;
        }, {});

        const ocupacion = ((porEstado['OCUPADA'] || 0) / total * 100).toFixed(1);
        const limpieza = porEstado['LIMPIEZA'] || 0;
        const mantenimiento = porEstado['MANTENIMIENTO'] || 0;

        setEstadisticas({
            total,
            porEstado,
            porTipo,
            ocupacion,
            limpieza,
            mantenimiento,
            disponibilidad: porEstado['DISPONIBLE'] || 0
        });
    };

    // Filtrar y ordenar habitaciones
    const habitacionesFiltradas = useMemo(() => {
        let filtradas = [...habitaciones];

        // Aplicar filtros
        if (filters.estado !== 'TODAS') {
            filtradas = filtradas.filter(h => h.estado === filters.estado);
        }

        if (filters.tipo !== 'TODOS') {
            filtradas = filtradas.filter(h => h.tipo === filters.tipo);
        }

        if (filters.planta !== 'TODAS') {
            filtradas = filtradas.filter(h => {
                const planta = Math.floor(parseInt(h.numero) / 100);
                return planta === parseInt(filters.planta);
            });
        }

        if (filters.precio !== 'TODOS') {
            const rango = rangosPrecio[parseInt(filters.precio)];
            filtradas = filtradas.filter(h => {
                const precioHabitacion = tipoConfig[h.tipo]?.precio || 0;
                return (!rango.min || precioHabitacion >= rango.min) &&
                    (!rango.max || precioHabitacion <= rango.max);
            });
        }

        // Ordenar
        filtradas.sort((a, b) => {
            switch (sortBy) {
                case 'numero':
                    return parseInt(a.numero) - parseInt(b.numero);
                case 'tipo':
                    return a.tipo.localeCompare(b.tipo);
                case 'estado':
                    return a.estado.localeCompare(b.estado);
                case 'planta':
                    const plantaA = Math.floor(parseInt(a.numero) / 100);
                    const plantaB = Math.floor(parseInt(b.numero) / 100);
                    return plantaA - plantaB;
                default:
                    return 0;
            }
        });

        return filtradas;
    }, [habitaciones, filters, sortBy]);

    // Agrupar por planta
    const habitacionesPorPlanta = useMemo(() => {
        const agrupadas = {};
        habitacionesFiltradas.forEach(hab => {
            const planta = Math.floor(parseInt(hab.numero) / 100);
            if (!agrupadas[planta]) agrupadas[planta] = [];
            agrupadas[planta].push(hab);
        });
        return agrupadas;
    }, [habitacionesFiltradas]);

    // Cambiar estado de habitación
    const cambiarEstado = async (habId, nuevoEstado) => {
        try {
            const res = await fetch(`/api/habitaciones/${habId}/estado?estado=${nuevoEstado}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            });

            if (res.ok) {
                loadHabitaciones();
            } else {
                console.error('Error:', await res.text());
            }
        } catch (error) {
            console.error('Error cambiando estado:', error);
        }
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setFullscreen(true);
        } else {
            document.exitFullscreen();
            setFullscreen(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-96">
                <div className="relative">
                    <div className="w-20 h-20 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 w-20 h-20 border-4 border-blue-500 border-b-transparent rounded-full animate-spin"
                        style={{ animationDirection: 'reverse' }}></div>
                </div>
                <p className="mt-6 text-slate-400 text-lg">Cargando estado de habitaciones...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4">
            {/* Header Premium */}
            <div className="bg-gradient-to-r from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                            <FaBed className="text-amber-400" />
                            <span className="bg-gradient-to-r from-amber-400 to-yellow-400 bg-clip-text text-transparent">
                                Estado de Habitaciones
                            </span>
                        </h1>
                        <p className="text-slate-400 mt-1">
                            Control en tiempo real • {habitaciones.length} habitaciones • v2.0
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={loadHabitaciones}
                            className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
                            title="Actualizar"
                        >
                            <FaSync />
                        </button>
                        <button
                            onClick={toggleFullscreen}
                            className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
                            title={fullscreen ? 'Salir pantalla completa' : 'Pantalla completa'}
                        >
                            {fullscreen ? <FaCompress /> : <FaExpand />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Panel de Estadísticas */}
            {estadisticas && (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <StatCard
                        icon={<FaDoorOpen />}
                        value={estadisticas.disponibilidad}
                        label="Disponibles"
                        color="emerald"
                        subtext={`${((estadisticas.disponibilidad / estadisticas.total) * 100).toFixed(0)}%`}
                    />
                    <StatCard
                        icon={<FaDoorClosed />}
                        value={estadisticas.porEstado['OCUPADA'] || 0}
                        label="Ocupadas"
                        color="red"
                        subtext={`${estadisticas.ocupacion}% ocupación`}
                    />
                    <StatCard
                        icon={<FaBroom />}
                        value={estadisticas.limpieza}
                        label="Limpieza"
                        color="amber"
                        subtext="En preparación"
                    />
                    <StatCard
                        icon={<FaWrench />}
                        value={estadisticas.mantenimiento}
                        label="Mantenimiento"
                        color="purple"
                        subtext="En reparación"
                    />
                    <StatCard
                        icon={<FaChartBar />}
                        value={`${estadisticas.ocupacion}%`}
                        label="Ocupación"
                        color="blue"
                        subtext="Tasa actual"
                    />
                    <StatCard
                        icon={<FaClock />}
                        value={ultimaActualizacion?.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                        label="Actualizado"
                        color="slate"
                        subtext="Última actualización"
                    />
                </div>
            )}

            {/* Panel de Control */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${showFilters
                                ? 'bg-amber-500 text-slate-900'
                                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                                }`}
                        >
                            <FaFilter />
                            Filtros
                        </button>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="bg-slate-700 border border-slate-600 rounded-xl px-4 py-2 text-white"
                        >
                            <option value="numero">Ordenar por número</option>
                            <option value="tipo">Ordenar por tipo</option>
                            <option value="estado">Ordenar por estado</option>
                            <option value="planta">Ordenar por planta</option>
                        </select>

                        <div className="flex bg-slate-700 rounded-xl p-1">
                            {['grid', 'list'].map(mode => (
                                <button
                                    key={mode}
                                    onClick={() => setViewMode(mode)}
                                    className={`px-4 py-2 rounded-lg transition-colors ${viewMode === mode
                                        ? 'bg-amber-500 text-slate-900'
                                        : 'text-slate-400 hover:text-white'
                                        }`}
                                >
                                    {mode === 'grid' ? 'Mosaico' : 'Lista'}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="text-sm text-slate-400">
                        Mostrando {habitacionesFiltradas.length} de {habitaciones.length} habitaciones
                    </div>
                </div>

                {/* Filtros desplegables */}
                {showFilters && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Estado</label>
                            <select
                                value={filters.estado}
                                onChange={(e) => setFilters({ ...filters, estado: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white"
                            >
                                <option value="TODAS">Todos los estados</option>
                                {Object.entries(estadoConfig).map(([estado, config]) => (
                                    <option key={estado} value={estado}>
                                        {config.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Tipo</label>
                            <select
                                value={filters.tipo}
                                onChange={(e) => setFilters({ ...filters, tipo: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white"
                            >
                                <option value="TODOS">Todos los tipos</option>
                                {Object.keys(tipoConfig).map(tipo => (
                                    <option key={tipo} value={tipo}>
                                        {tipo}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Planta</label>
                            <select
                                value={filters.planta}
                                onChange={(e) => setFilters({ ...filters, planta: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white"
                            >
                                <option value="TODAS">Todas las plantas</option>
                                {plantas.map(p => (
                                    <option key={p} value={p}>Planta {p}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Precio</label>
                            <select
                                value={filters.precio}
                                onChange={(e) => setFilters({ ...filters, precio: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white"
                            >
                                <option value="TODOS">Todos los precios</option>
                                {rangosPrecio.map((rango, index) => (
                                    <option key={index} value={index}>
                                        {rango.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                )}
            </div>

            {/* Vista de Habitaciones */}
            {viewMode === 'grid' ? (
                <GridVista
                    habitaciones={habitacionesFiltradas}
                    estadoConfig={estadoConfig}
                    tipoConfig={tipoConfig}
                    habitacionesPorPlanta={habitacionesPorPlanta}
                    plantas={plantas}
                    cambiarEstado={cambiarEstado}
                    setSelectedHabitacion={setSelectedHabitacion}
                />
            ) : (
                <ListVista
                    habitaciones={habitacionesFiltradas}
                    estadoConfig={estadoConfig}
                    tipoConfig={tipoConfig}
                    cambiarEstado={cambiarEstado}
                    setSelectedHabitacion={setSelectedHabitacion}
                />
            )}

            {/* Modal de Detalle de Habitación */}
            {selectedHabitacion && (
                <HabitacionModal
                    habitacion={selectedHabitacion}
                    estadoConfig={estadoConfig}
                    tipoConfig={tipoConfig}
                    onClose={() => setSelectedHabitacion(null)}
                    cambiarEstado={cambiarEstado}
                    getToken={getToken}
                />
            )}

            {/* Leyenda */}
            <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                    <FaInfoCircle className="text-amber-400" />
                    Leyenda de Estados
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {Object.entries(estadoConfig).map(([estado, config]) => (
                        <div key={estado} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl">
                            <div className={`p-2 rounded-lg ${config.bg}`}>
                                <config.icon className={config.text} />
                            </div>
                            <div>
                                <p className="font-medium text-white">{config.label}</p>
                                <p className="text-xs text-slate-400">{config.descripcion}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// Componente para Vista en Grid
function GridVista({ habitaciones, estadoConfig, tipoConfig, habitacionesPorPlanta, plantas, cambiarEstado, setSelectedHabitacion }) {
    if (habitaciones.length === 0) {
        return (
            <div className="text-center py-12 bg-slate-800/30 rounded-2xl border border-slate-700/50">
                <FaSearch className="text-6xl text-slate-600 mx-auto mb-4" />
                <p className="text-xl text-slate-400">No hay habitaciones con los filtros aplicados</p>
                <p className="text-slate-500">Intenta cambiar los criterios de búsqueda</p>
            </div>
        );
    }

    return (
        <div className="space-y-12">
            {plantas.map(planta => {
                const habitacionesPlanta = habitacionesPorPlanta[planta] || [];
                if (habitacionesPlanta.length === 0) return null;

                return (
                    <div key={planta} className="relative">
                        {/* Línea separadora visual entre plantas */}
                        {planta > 1 && (
                            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 flex items-center gap-4">
                                <div className="w-24 h-px bg-gradient-to-r from-transparent to-amber-500/30" />
                                <div className="w-2 h-2 rounded-full bg-amber-500/50" />
                                <div className="w-24 h-px bg-gradient-to-l from-transparent to-amber-500/30" />
                            </div>
                        )}

                        <div className="bg-slate-800/40 backdrop-blur-sm rounded-3xl p-8 border border-slate-700/50 shadow-xl">
                            {/* Header de la planta */}
                            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-700/30">
                                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                                    <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                        <span className="text-amber-400 font-bold">{planta}</span>
                                    </div>
                                    <span className="text-amber-400">Planta {planta}</span>
                                    <span className="text-slate-500 text-base font-normal ml-2">
                                        ({habitacionesPlanta.length} habitaciones)
                                    </span>
                                </h2>
                                <div className="flex items-center gap-4">
                                    {Object.entries(estadoConfig).map(([estado, config]) => {
                                        const count = habitacionesPlanta.filter(h => h.estado === estado).length;
                                        if (count === 0) return null;
                                        return (
                                            <div key={estado} className="flex items-center gap-2 px-3 py-1 bg-slate-900/50 rounded-lg">
                                                <config.icon className={`${config.text} text-sm`} />
                                                <span className="text-white font-medium">{count}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Grid de habitaciones - más separación */}
                            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-6">
                                {habitacionesPlanta.map(hab => {
                                    const estado = estadoConfig[hab.estado];
                                    const tipo = tipoConfig[hab.tipo];

                                    return (
                                        <div
                                            key={hab.id}
                                            onClick={() => setSelectedHabitacion(hab)}
                                            className="cursor-pointer transition-all hover:scale-105 hover:shadow-2xl"
                                        >
                                            <div className={`p-5 rounded-2xl border-2 ${estado.border} bg-gradient-to-br ${estado.color} min-w-[90px]`}>
                                                {/* Número de habitación */}
                                                <p className="text-3xl font-bold text-white text-center mb-2">
                                                    {hab.numero}
                                                </p>

                                                {/* Icono de estado */}
                                                <div className="flex justify-center mb-2">
                                                    <estado.icon className={`text-2xl ${estado.text}`} />
                                                </div>

                                                {/* Tipo de habitación */}
                                                <p className="text-xs text-center text-slate-400">
                                                    {hab.tipo}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

// Componente para Vista en Lista
function ListVista({ habitaciones, estadoConfig, tipoConfig, cambiarEstado, setSelectedHabitacion }) {
    return (
        <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl border border-slate-700/50 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="bg-slate-900/50">
                            <th className="p-4 text-left text-slate-400 font-medium">Habitación</th>
                            <th className="p-4 text-left text-slate-400 font-medium">Tipo</th>
                            <th className="p-4 text-left text-slate-400 font-medium">Estado</th>
                            <th className="p-4 text-left text-slate-400 font-medium">Planta</th>
                            <th className="p-4 text-left text-slate-400 font-medium">Precio/Noche</th>
                            <th className="p-4 text-left text-slate-400 font-medium">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {habitaciones.map(hab => {
                            const estado = estadoConfig[hab.estado];
                            const tipo = tipoConfig[hab.tipo];
                            const planta = Math.floor(parseInt(hab.numero) / 100);

                            return (
                                <tr
                                    key={hab.id}
                                    className="border-b border-slate-700/50 hover:bg-slate-700/20 cursor-pointer"
                                    onClick={() => setSelectedHabitacion(hab)}
                                >
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${estado.bg}`}>
                                                <estado.icon className={estado.text} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-white text-lg">#{hab.numero}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            {tipo && <tipo.icon className="text-amber-400" />}
                                            <span className="text-white">{hab.tipo}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-sm ${estado.bg} ${estado.text}`}>
                                            {estado.label}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <span className="text-slate-300">Planta {planta}</span>
                                    </td>
                                    <td className="p-4">
                                        <span className="text-white font-bold">S/ {tipo?.precio || 0}</span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    cambiarEstado(hab.id, 'DISPONIBLE');
                                                }}
                                                className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 text-sm"
                                                title="Disponible"
                                            >
                                                <FaDoorOpen />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    cambiarEstado(hab.id, 'LIMPIEZA');
                                                }}
                                                className="px-3 py-1 bg-amber-500/20 text-amber-400 rounded-lg hover:bg-amber-500/30 text-sm"
                                                title="Limpieza"
                                            >
                                                <FaBroom />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    cambiarEstado(hab.id, 'MANTENIMIENTO');
                                                }}
                                                className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 text-sm"
                                                title="Mantenimiento"
                                            >
                                                <FaWrench />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function HabitacionModal({ habitacion, estadoConfig, tipoConfig, onClose, cambiarEstado, getToken }) {
    const estado = estadoConfig[habitacion.estado];
    const tipo = tipoConfig[habitacion.tipo];
    const planta = Math.floor(parseInt(habitacion.numero) / 100);
    const [reserva, setReserva] = useState(null);
    const [loadingReserva, setLoadingReserva] = useState(false);

    // Cargar reserva si la habitación está RESERVADA
    useEffect(() => {
        if (habitacion.estado === 'RESERVADA') {
            loadReserva();
        }
    }, [habitacion]);

    const loadReserva = async () => {
        setLoadingReserva(true);
        try {
            const res = await fetch(`/api/reservas/habitacion/${habitacion.id}`, {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (res.ok) {
                setReserva(await res.json());
            }
        } catch (e) {
            console.error('Error cargando reserva:', e);
        } finally {
            setLoadingReserva(false);
        }
    };

    const handleCheckin = async () => {
        if (!reserva) return;
        try {
            const res = await fetch(`/api/reservas/${reserva.id}/checkin`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (res.ok) {
                onClose();
            }
        } catch (e) {
            console.error('Error en check-in:', e);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-gradient-to-br from-slate-900 to-slate-950 rounded-3xl p-8 w-full max-w-2xl border border-slate-700/50">
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 w-10 h-10 rounded-xl flex items-center justify-center"
                >
                    <FaTimesCircle />
                </button>

                <div className="flex items-start gap-6">
                    {/* Información principal */}
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`p-4 rounded-xl ${estado.bg}`}>
                                <estado.icon className={`text-3xl ${estado.text}`} />
                            </div>
                            <div>
                                <h2 className="text-3xl font-bold text-white">
                                    Habitación #{habitacion.numero}
                                </h2>
                                <p className={`text-lg ${estado.text}`}>{estado.label}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <InfoItem label="Tipo" value={habitacion.tipo} icon={tipo?.icon} />
                            <InfoItem label="Planta" value={`Planta ${planta}`} />
                            <InfoItem label="Precio/noche" value={`S/ ${tipo?.precio || 0}`} />
                            <InfoItem label="Capacidad" value={`${tipo?.capacidad || 1} persona(s)`} />
                        </div>

                        {/* Info de reserva si está RESERVADA */}
                        {habitacion.estado === 'RESERVADA' && (
                            <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 mb-6">
                                <h3 className="text-blue-400 font-bold mb-3 flex items-center gap-2">
                                    <FaCalendarAlt /> Reserva Confirmada
                                </h3>
                                {loadingReserva ? (
                                    <p className="text-slate-400">Cargando información...</p>
                                ) : reserva ? (
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Cliente:</span>
                                            <span className="text-white font-bold">
                                                {reserva.clienteNombre} {reserva.clienteApellido}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Código:</span>
                                            <span className="text-amber-400 font-mono">{reserva.codigoReserva}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Fechas:</span>
                                            <span className="text-white">
                                                {reserva.fechaInicio} - {reserva.fechaFin}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Total:</span>
                                            <span className="text-emerald-400 font-bold">S/ {reserva.total}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Estado:</span>
                                            <span className="text-blue-400">{reserva.estado}</span>
                                        </div>

                                        <button
                                            onClick={handleCheckin}
                                            className="w-full mt-4 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-bold rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all flex items-center justify-center gap-2"
                                        >
                                            <FaDoorOpen /> Hacer Check-In
                                        </button>
                                    </div>
                                ) : (
                                    <p className="text-slate-400">No se encontró información de reserva</p>
                                )}
                            </div>
                        )}

                        {/* Servicios */}
                        {tipo?.servicios && (
                            <div className="mb-6">
                                <h3 className="text-white font-bold mb-3">Servicios incluidos</h3>
                                <div className="flex flex-wrap gap-2">
                                    {tipo.servicios.map((servicio, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-slate-800/50 text-slate-300 rounded-lg text-sm">
                                            {servicio}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Panel de acciones */}
                    <div className="w-48 space-y-3">
                        <h3 className="text-white font-bold mb-3">Cambiar estado</h3>
                        {Object.entries(estadoConfig).map(([estadoKey, config]) => (
                            <button
                                key={estadoKey}
                                onClick={() => {
                                    cambiarEstado(habitacion.id, estadoKey);
                                    onClose();
                                }}
                                disabled={habitacion.estado === estadoKey}
                                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${habitacion.estado === estadoKey
                                    ? config.bg + ' ' + config.text
                                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                    }`}
                            >
                                <config.icon />
                                <span>{config.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

// Componentes auxiliares
function StatCard({ icon, value, label, color, subtext }) {
    const colorClasses = {
        emerald: 'border-emerald-500/30 text-emerald-400',
        red: 'border-red-500/30 text-red-400',
        amber: 'border-amber-500/30 text-amber-400',
        purple: 'border-purple-500/30 text-purple-400',
        blue: 'border-blue-500/30 text-blue-400',
        slate: 'border-slate-500/30 text-slate-400'
    };

    return (
        <div className={`bg-slate-800/40 backdrop-blur-sm border rounded-2xl p-4 ${colorClasses[color]}`}>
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

function InfoItem({ label, value, icon: Icon }) {
    return (
        <div className="bg-slate-800/30 rounded-xl p-3">
            <p className="text-slate-400 text-sm">{label}</p>
            <div className="flex items-center gap-2">
                {Icon && <Icon className="text-amber-400" />}
                <p className="text-white font-medium">{value}</p>
            </div>
        </div>
    );
}