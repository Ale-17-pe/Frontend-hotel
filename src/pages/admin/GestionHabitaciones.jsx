import { useState, useEffect } from 'react';
import { habitacionesApi } from '../../services/api';
import {
    FaBed, FaPlus, FaCheck, FaTimes, FaBroom, FaTools,
    FaDoorOpen, FaSearch, FaLayerGroup, FaChevronDown, FaChevronRight
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

export default function GestionHabitaciones() {
    const { getToken } = useAuth();
    const [habitaciones, setHabitaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtro, setFiltro] = useState('TODOS');
    const [busqueda, setBusqueda] = useState('');
    const [expandedTipos, setExpandedTipos] = useState({});
    const [showModal, setShowModal] = useState(false);
    const [showBatchModal, setShowBatchModal] = useState(false);
    const [selectedHab, setSelectedHab] = useState(null);
    const [creandoLote, setCreandoLote] = useState(false);
    const [newHabitacion, setNewHabitacion] = useState({ numero: '', tipo: 'SIMPLE', precio: '' });
    const [batchData, setBatchData] = useState({
        numeroDesde: '',
        numeroHasta: '',
        tipo: 'SUITE',
        precio: ''
    });
    // Price editing per room
    const [showEditPrecios, setShowEditPrecios] = useState(false);
    const [editPrecios, setEditPrecios] = useState({ precio: '', precio12Horas: '', precioHora: '' });
    // Price config by TYPE modal
    const [showPreciosTipo, setShowPreciosTipo] = useState(false);
    const [preciosTipo, setPreciosTipo] = useState({
        SIMPLE: { precio: 80, precio12Horas: 50, precioHora: 10 },
        DOBLE: { precio: 120, precio12Horas: 70, precioHora: 15 },
        SUITE: { precio: 200, precio12Horas: 120, precioHora: 25 }
    });
    const [guardandoPrecios, setGuardandoPrecios] = useState(false);

    useEffect(() => {
        loadHabitaciones();
    }, []);

    const loadHabitaciones = async () => {
        try {
            const response = await habitacionesApi.listar();
            setHabitaciones(response.data);
            // Expandir todos los tipos por defecto
            const tipos = [...new Set(response.data.map(h => h.tipo))];
            const expanded = {};
            tipos.forEach(t => expanded[t] = true);
            setExpandedTipos(expanded);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCambiarEstado = async (id, nuevoEstado) => {
        try {
            await habitacionesApi.cambiarEstado(id, nuevoEstado);
            loadHabitaciones();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleCrear = async (e) => {
        e.preventDefault();
        try {
            await habitacionesApi.crear({
                numero: newHabitacion.numero,
                tipo: newHabitacion.tipo,
                precio: parseFloat(newHabitacion.precio)
            });
            setShowModal(false);
            setNewHabitacion({ numero: '', tipo: 'SIMPLE', precio: '' });
            loadHabitaciones();
        } catch (error) {
            alert(error.response?.data?.message || 'Error al crear habitación');
        }
    };

    const handleCrearLote = async (e) => {
        e.preventDefault();
        setCreandoLote(true);
        try {
            const res = await fetch('/api/habitaciones/crear-lote', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify({
                    numeroDesde: parseInt(batchData.numeroDesde),
                    numeroHasta: parseInt(batchData.numeroHasta),
                    tipo: batchData.tipo,
                    precio: parseFloat(batchData.precio)
                })
            });
            const data = await res.json();
            if (res.ok) {
                alert(`✅ ${data.creadas} habitaciones creadas!`);
                setShowBatchModal(false);
                setBatchData({ numeroDesde: '', numeroHasta: '', tipo: 'SUITE', precio: '' });
                loadHabitaciones();
            } else {
                alert(data.message || 'Error');
            }
        } catch (error) {
            alert('Error de conexión: ' + error.message);
        } finally {
            setCreandoLote(false);
        }
    };

    const toggleTipo = (tipo) => {
        setExpandedTipos(prev => ({ ...prev, [tipo]: !prev[tipo] }));
    };

    const abrirEditPrecios = (hab) => {
        setEditPrecios({
            precio: hab.precio || '',
            precio12Horas: hab.precio12Horas || '',
            precioHora: hab.precioHora || ''
        });
        setShowEditPrecios(true);
    };

    const handleActualizarPrecios = async () => {
        if (!selectedHab) return;
        try {
            const res = await fetch(`/api/habitaciones/${selectedHab.id}/precios`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify({
                    precio: parseFloat(editPrecios.precio) || null,
                    precio12Horas: parseFloat(editPrecios.precio12Horas) || null,
                    precioHora: parseFloat(editPrecios.precioHora) || null
                })
            });
            if (res.ok) {
                alert('✅ Precios actualizados!');
                setShowEditPrecios(false);
                setSelectedHab(null);
                loadHabitaciones();
            } else {
                alert('Error al actualizar precios');
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    };

    const guardarPreciosPorTipo = async () => {
        setGuardandoPrecios(true);
        try {
            for (const tipo of Object.keys(preciosTipo)) {
                await fetch(`/api/habitaciones/precios-tipo/${tipo}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${getToken()}`
                    },
                    body: JSON.stringify(preciosTipo[tipo])
                });
            }
            alert('✅ Precios actualizados para todos los tipos!');
            setShowPreciosTipo(false);
            loadHabitaciones();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setGuardandoPrecios(false);
        }
    };

    // Agrupar habitaciones por tipo
    const habitacionesFiltradas = habitaciones
        .filter(h => filtro === 'TODOS' || h.estado === filtro)
        .filter(h => h.numero.includes(busqueda) || h.tipo.toLowerCase().includes(busqueda.toLowerCase()));

    const habitacionesPorTipo = habitacionesFiltradas.reduce((acc, h) => {
        if (!acc[h.tipo]) acc[h.tipo] = [];
        acc[h.tipo].push(h);
        return acc;
    }, {});

    const tiposOrdenados = ['SUITE', 'MATRIMONIAL', 'DOBLE', 'SIMPLE'].filter(t => habitacionesPorTipo[t]);

    const estadoColors = {
        'DISPONIBLE': 'bg-emerald-500 text-white',
        'OCUPADA': 'bg-red-500 text-white',
        'LIMPIEZA': 'bg-amber-500 text-white',
        'MANTENIMIENTO': 'bg-purple-500 text-white',
    };

    const tipoColors = {
        'SUITE': 'from-amber-500 to-amber-600',
        'MATRIMONIAL': 'from-pink-500 to-pink-600',
        'DOBLE': 'from-blue-500 to-blue-600',
        'SIMPLE': 'from-slate-500 to-slate-600',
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
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Gestión de Habitaciones</h1>
                    <p className="text-slate-400">{habitaciones.length} habitaciones en {Object.keys(habitacionesPorTipo).length} tipos</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                    <button
                        onClick={() => setShowPreciosTipo(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-400 to-purple-600 text-white font-semibold rounded-xl"
                    >
                        💰 Precios
                    </button>
                    <button
                        onClick={() => setShowBatchModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-400 to-emerald-600 text-slate-900 font-semibold rounded-xl"
                    >
                        <FaLayerGroup /> Crear Lote
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold rounded-xl"
                    >
                        <FaPlus /> Nueva
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Buscar por número..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white"
                    />
                </div>
                <div className="flex gap-2 flex-wrap">
                    {['TODOS', 'DISPONIBLE', 'OCUPADA', 'LIMPIEZA', 'MANTENIMIENTO'].map((estado) => (
                        <button
                            key={estado}
                            onClick={() => setFiltro(estado)}
                            className={`px-3 py-2 rounded-xl text-sm font-medium ${filtro === estado
                                ? 'bg-amber-500 text-slate-900'
                                : 'bg-slate-800 text-slate-400'
                                }`}
                        >
                            {estado === 'TODOS' ? 'Todos' : estado}
                        </button>
                    ))}
                </div>
            </div>

            {/* Accordion por Tipo */}
            <div className="space-y-4">
                {tiposOrdenados.map(tipo => {
                    const habitacionesDelTipo = habitacionesPorTipo[tipo] || [];
                    const disponibles = habitacionesDelTipo.filter(h => h.estado === 'DISPONIBLE').length;
                    const isExpanded = expandedTipos[tipo];

                    return (
                        <div key={tipo} className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden">
                            {/* Header del Tipo */}
                            <button
                                onClick={() => toggleTipo(tipo)}
                                className={`w-full flex items-center justify-between p-4 bg-gradient-to-r ${tipoColors[tipo] || 'from-slate-600 to-slate-700'} text-white`}
                            >
                                <div className="flex items-center gap-3">
                                    {isExpanded ? <FaChevronDown /> : <FaChevronRight />}
                                    <FaBed className="text-xl" />
                                    <span className="text-lg font-bold">{tipo}</span>
                                    <span className="bg-white/20 px-2 py-0.5 rounded-full text-sm">
                                        {habitacionesDelTipo.length} hab.
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="bg-emerald-500 px-2 py-0.5 rounded-full text-sm">
                                        {disponibles} disponibles
                                    </span>
                                    <span className="text-white/80">
                                        S/ {habitacionesDelTipo[0]?.precio || 0}
                                    </span>
                                </div>
                            </button>

                            {/* Lista de Habitaciones (Grid) */}
                            {isExpanded && (
                                <div className="p-4 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2">
                                    {habitacionesDelTipo.map(hab => (
                                        <button
                                            key={hab.id}
                                            onClick={() => setSelectedHab(hab)}
                                            className={`p-2 rounded-lg text-center ${estadoColors[hab.estado]} hover:opacity-80 transition-opacity`}
                                        >
                                            <span className="font-bold text-sm">#{hab.numero}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}

                {tiposOrdenados.length === 0 && (
                    <div className="text-center py-12 text-slate-500">
                        <FaBed className="text-4xl mx-auto mb-4" />
                        <p>No hay habitaciones que coincidan</p>
                    </div>
                )}
            </div>

            {/* Modal Nueva Habitación */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setShowModal(false)} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md">
                        <h3 className="text-xl font-bold text-white mb-4">Nueva Habitación</h3>
                        <form onSubmit={handleCrear} className="space-y-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Número</label>
                                <input
                                    type="text"
                                    value={newHabitacion.numero}
                                    onChange={(e) => setNewHabitacion({ ...newHabitacion, numero: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                    placeholder="101"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Tipo</label>
                                <select
                                    value={newHabitacion.tipo}
                                    onChange={(e) => setNewHabitacion({ ...newHabitacion, tipo: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                >
                                    <option value="SIMPLE">Simple</option>
                                    <option value="DOBLE">Doble</option>
                                    <option value="SUITE">Suite</option>
                                    <option value="MATRIMONIAL">Matrimonial</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Precio (S/)</label>
                                <input
                                    type="number"
                                    value={newHabitacion.precio}
                                    onChange={(e) => setNewHabitacion({ ...newHabitacion, precio: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                    required
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-3 bg-slate-800 text-white rounded-xl">Cancelar</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-amber-500 text-slate-900 font-semibold rounded-xl">Crear</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Crear en Lote */}
            {showBatchModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setShowBatchModal(false)} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <FaLayerGroup className="text-emerald-400" /> Crear en Lote
                        </h3>
                        <form onSubmit={handleCrearLote} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-400 text-sm mb-2">Desde #</label>
                                    <input
                                        type="number"
                                        value={batchData.numeroDesde}
                                        onChange={(e) => setBatchData({ ...batchData, numeroDesde: e.target.value })}
                                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-slate-400 text-sm mb-2">Hasta #</label>
                                    <input
                                        type="number"
                                        value={batchData.numeroHasta}
                                        onChange={(e) => setBatchData({ ...batchData, numeroHasta: e.target.value })}
                                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Tipo</label>
                                <select
                                    value={batchData.tipo}
                                    onChange={(e) => setBatchData({ ...batchData, tipo: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                >
                                    <option value="SIMPLE">Simple</option>
                                    <option value="DOBLE">Doble</option>
                                    <option value="SUITE">Suite</option>
                                    <option value="MATRIMONIAL">Matrimonial</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Precio (S/)</label>
                                <input
                                    type="number"
                                    value={batchData.precio}
                                    onChange={(e) => setBatchData({ ...batchData, precio: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                    required
                                />
                            </div>
                            {batchData.numeroDesde && batchData.numeroHasta && (
                                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3">
                                    <p className="text-emerald-400 text-sm">
                                        Se crearán <strong>{Math.max(0, parseInt(batchData.numeroHasta) - parseInt(batchData.numeroDesde) + 1)}</strong> habitaciones
                                    </p>
                                </div>
                            )}
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setShowBatchModal(false)} className="flex-1 px-4 py-3 bg-slate-800 text-white rounded-xl">Cancelar</button>
                                <button type="submit" disabled={creandoLote} className="flex-1 px-4 py-3 bg-emerald-500 text-slate-900 font-semibold rounded-xl disabled:opacity-50">
                                    {creandoLote ? 'Creando...' : 'Crear Lote'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Modal Cambiar Estado */}
            {selectedHab && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setSelectedHab(null)} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-sm">
                        <div className="text-center mb-6">
                            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${estadoColors[selectedHab.estado]} mb-3`}>
                                <FaBed className="text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold text-white">Habitación #{selectedHab.numero}</h3>
                            <p className="text-slate-400">{selectedHab.tipo} • S/ {selectedHab.precio}</p>
                            <p className="text-sm mt-2">
                                Estado actual: <span className={`px-2 py-0.5 rounded-full text-xs ${estadoColors[selectedHab.estado]}`}>{selectedHab.estado}</span>
                            </p>
                        </div>

                        <div className="space-y-2">
                            <p className="text-slate-400 text-sm mb-3">Cambiar estado a:</p>

                            {selectedHab.estado !== 'DISPONIBLE' && (
                                <button
                                    onClick={() => { handleCambiarEstado(selectedHab.id, 'DISPONIBLE'); setSelectedHab(null); }}
                                    className="w-full py-3 bg-emerald-500 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-emerald-400"
                                >
                                    <FaDoorOpen /> Disponible
                                </button>
                            )}

                            {selectedHab.estado !== 'OCUPADA' && (
                                <button
                                    onClick={() => { handleCambiarEstado(selectedHab.id, 'OCUPADA'); setSelectedHab(null); }}
                                    className="w-full py-3 bg-red-500 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-red-400"
                                >
                                    <FaTimes /> Ocupada
                                </button>
                            )}

                            {selectedHab.estado !== 'LIMPIEZA' && (
                                <button
                                    onClick={() => { handleCambiarEstado(selectedHab.id, 'LIMPIEZA'); setSelectedHab(null); }}
                                    className="w-full py-3 bg-amber-500 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-amber-400"
                                >
                                    <FaBroom /> Limpieza
                                </button>
                            )}

                            {selectedHab.estado !== 'MANTENIMIENTO' && (
                                <button
                                    onClick={() => { handleCambiarEstado(selectedHab.id, 'MANTENIMIENTO'); setSelectedHab(null); }}
                                    className="w-full py-3 bg-purple-500 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-purple-400"
                                >
                                    <FaTools /> Mantenimiento
                                </button>
                            )}
                        </div>

                        {/* Editar Precios */}
                        <div className="mt-4 pt-4 border-t border-slate-700">
                            {!showEditPrecios ? (
                                <button
                                    onClick={() => abrirEditPrecios(selectedHab)}
                                    className="w-full py-2 text-amber-400 hover:bg-amber-500/10 rounded-xl text-sm"
                                >
                                    ✏️ Editar Precios
                                </button>
                            ) : (
                                <div className="space-y-3">
                                    <p className="text-amber-400 text-sm font-medium">Editar Precios</p>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div>
                                            <label className="block text-slate-400 text-xs mb-1">Día (S/)</label>
                                            <input
                                                type="number"
                                                value={editPrecios.precio}
                                                onChange={(e) => setEditPrecios({ ...editPrecios, precio: e.target.value })}
                                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-slate-400 text-xs mb-1">12H (S/)</label>
                                            <input
                                                type="number"
                                                value={editPrecios.precio12Horas}
                                                onChange={(e) => setEditPrecios({ ...editPrecios, precio12Horas: e.target.value })}
                                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-slate-400 text-xs mb-1">Hora (S/)</label>
                                            <input
                                                type="number"
                                                value={editPrecios.precioHora}
                                                onChange={(e) => setEditPrecios({ ...editPrecios, precioHora: e.target.value })}
                                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setShowEditPrecios(false)}
                                            className="flex-1 py-2 bg-slate-700 text-white rounded-lg text-sm"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            onClick={handleActualizarPrecios}
                                            className="flex-1 py-2 bg-amber-500 text-slate-900 font-medium rounded-lg text-sm"
                                        >
                                            Guardar
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => { setSelectedHab(null); setShowEditPrecios(false); }}
                            className="w-full mt-4 py-2 text-slate-400 hover:text-white"
                        >
                            Cancelar
                        </button>
                    </div>
                </div>
            )}

            {/* Modal Configurar Precios por Tipo */}
            {showPreciosTipo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setShowPreciosTipo(false)} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <h3 className="text-xl font-bold text-white mb-2">💰 Configurar Precios por Tipo</h3>
                        <p className="text-slate-400 text-sm mb-6">Los cambios se aplicarán a todas las habitaciones del mismo tipo.</p>

                        <div className="space-y-4">
                            {['SIMPLE', 'DOBLE', 'SUITE'].map(tipo => (
                                <div key={tipo} className="bg-slate-800 rounded-xl p-4">
                                    <h4 className="text-white font-bold mb-3 flex items-center gap-2">
                                        <span className={`w-3 h-3 rounded-full bg-gradient-to-r ${tipo === 'SIMPLE' ? 'from-slate-500 to-slate-600' :
                                                tipo === 'DOBLE' ? 'from-blue-500 to-blue-600' :
                                                    'from-amber-500 to-amber-600'
                                            }`}></span>
                                        {tipo}
                                    </h4>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div>
                                            <label className="block text-slate-400 text-xs mb-1">Por Día (S/)</label>
                                            <input
                                                type="number"
                                                value={preciosTipo[tipo]?.precio || ''}
                                                onChange={(e) => setPreciosTipo({
                                                    ...preciosTipo,
                                                    [tipo]: { ...preciosTipo[tipo], precio: parseFloat(e.target.value) || 0 }
                                                })}
                                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-slate-400 text-xs mb-1">Por 12H (S/)</label>
                                            <input
                                                type="number"
                                                value={preciosTipo[tipo]?.precio12Horas || ''}
                                                onChange={(e) => setPreciosTipo({
                                                    ...preciosTipo,
                                                    [tipo]: { ...preciosTipo[tipo], precio12Horas: parseFloat(e.target.value) || 0 }
                                                })}
                                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-slate-400 text-xs mb-1">Por Hora Extra (S/)</label>
                                            <input
                                                type="number"
                                                value={preciosTipo[tipo]?.precioHora || ''}
                                                onChange={(e) => setPreciosTipo({
                                                    ...preciosTipo,
                                                    [tipo]: { ...preciosTipo[tipo], precioHora: parseFloat(e.target.value) || 0 }
                                                })}
                                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setShowPreciosTipo(false)}
                                className="flex-1 py-3 bg-slate-700 text-white rounded-xl"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={guardarPreciosPorTipo}
                                disabled={guardandoPrecios}
                                className="flex-1 py-3 bg-amber-500 text-slate-900 font-bold rounded-xl disabled:opacity-50"
                            >
                                {guardandoPrecios ? 'Guardando...' : 'Guardar Precios'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
