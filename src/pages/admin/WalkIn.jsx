import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { habitacionesApi, reservasApi } from '../../services/api';
import {
    FaWalking, FaUser, FaIdCard, FaPhone, FaBed, FaCalendarAlt,
    FaMoneyBillWave, FaCamera, FaCheck, FaTimes, FaArrowLeft, FaClock
} from 'react-icons/fa';

export default function WalkIn() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [habitaciones, setHabitaciones] = useState([]);
    const [step, setStep] = useState(1);
    const [success, setSuccess] = useState(null);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        nombre: '',
        apellido: '',
        dni: '',
        telefono: '',
        tipoHabitacion: '',
        habitacionId: '',
        modalidad: 'HORAS', // HORAS o DIAS
        noches: 1,
        metodoPago: 'EFECTIVO',
        montoPagado: '',
        notas: ''
    });
    const [evidencia, setEvidencia] = useState(null);

    useEffect(() => {
        loadHabitaciones();
    }, []);

    const loadHabitaciones = async () => {
        try {
            const response = await habitacionesApi.listar();
            setHabitaciones(response.data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    // Agrupar por tipo con conteo de disponibles
    const tiposAgrupados = habitaciones.reduce((acc, h) => {
        if (!acc[h.tipo]) {
            acc[h.tipo] = { tipo: h.tipo, precio: h.precio, total: 0, disponibles: 0, habitaciones: [] };
        }
        acc[h.tipo].total++;
        acc[h.tipo].habitaciones.push(h);
        if (h.estado === 'DISPONIBLE') {
            acc[h.tipo].disponibles++;
        }
        return acc;
    }, {});

    const tiposOrdenados = ['SUITE', 'MATRIMONIAL', 'DOBLE', 'SIMPLE'].filter(t => tiposAgrupados[t]);

    // Seleccionar tipo y auto-asignar habitación
    const handleSelectTipo = (tipo) => {
        const tipoData = tiposAgrupados[tipo];
        const habDisponible = tipoData.habitaciones.find(h => h.estado === 'DISPONIBLE');

        if (habDisponible) {
            setFormData({
                ...formData,
                tipoHabitacion: tipo,
                habitacionId: habDisponible.id
            });
        } else {
            setFormData({
                ...formData,
                tipoHabitacion: tipo,
                habitacionId: ''
            });
        }
    };

    const selectedHabitacion = habitaciones.find(h => h.id == formData.habitacionId);
    const selectedTipo = tiposAgrupados[formData.tipoHabitacion];
    const precioBase = selectedTipo?.precio || 0;
    const total = formData.modalidad === 'HORAS' ? precioBase : precioBase * formData.noches;

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('nombre', formData.nombre);
            formDataToSend.append('apellido', formData.apellido);
            formDataToSend.append('dni', formData.dni);
            formDataToSend.append('telefono', formData.telefono || '');
            formDataToSend.append('habitacionId', formData.habitacionId);
            formDataToSend.append('noches', formData.noches);
            formDataToSend.append('metodoPago', formData.metodoPago);
            formDataToSend.append('montoPagado', formData.montoPagado || total);
            formDataToSend.append('notas', formData.notas || '');
            formDataToSend.append('modalidad', formData.modalidad); // HORAS o DIAS
            if (evidencia) {
                formDataToSend.append('evidencia', evidencia);
            }

            const response = await reservasApi.walkIn(formDataToSend);
            setSuccess(response.data);
            setStep(4);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al procesar walk-in');
        } finally {
            setLoading(false);
        }
    };

    const tipoColors = {
        'SUITE': 'from-amber-500 to-amber-600',
        'MATRIMONIAL': 'from-pink-500 to-pink-600',
        'DOBLE': 'from-blue-500 to-blue-600',
        'SIMPLE': 'from-slate-500 to-slate-600',
    };

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-4 mb-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center">
                        <FaWalking className="text-slate-900 text-xl" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">Registro Walk-In</h1>
                        <p className="text-slate-400">Cliente sin reserva previa</p>
                    </div>
                </div>
            </div>

            {/* Steps Indicator */}
            <div className="flex items-center justify-center gap-4 mb-8">
                {[1, 2, 3].map((s) => (
                    <div key={s} className="flex items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${step >= s
                            ? 'bg-amber-500 text-slate-900'
                            : 'bg-slate-800 text-slate-500'
                            }`}>
                            {step > s ? <FaCheck /> : s}
                        </div>
                        {s < 3 && <div className={`w-12 h-1 ${step > s ? 'bg-amber-500' : 'bg-slate-800'}`} />}
                    </div>
                ))}
            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-6">
                    {error}
                </div>
            )}

            {/* Step 1: Cliente */}
            {step === 1 && (
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <FaUser className="text-amber-400" /> Datos del Cliente
                    </h2>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Nombre *</label>
                            <input
                                type="text"
                                value={formData.nombre}
                                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Apellido *</label>
                            <input
                                type="text"
                                value={formData.apellido}
                                onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-slate-400 text-sm mb-2">DNI *</label>
                            <div className="relative">
                                <FaIdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    type="text"
                                    value={formData.dni}
                                    onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white"
                                    maxLength={12}
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Teléfono</label>
                            <div className="relative">
                                <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    type="text"
                                    value={formData.telefono}
                                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => setStep(2)}
                        disabled={!formData.nombre || !formData.apellido || !formData.dni}
                        className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold rounded-xl disabled:opacity-50"
                    >
                        Continuar
                    </button>
                </div>
            )}

            {/* Step 2: Tipo de Habitación */}
            {step === 2 && (
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <FaBed className="text-amber-400" /> Seleccionar Tipo de Habitación
                    </h2>

                    {/* Modalidad */}
                    <div>
                        <label className="block text-slate-400 text-sm mb-2">Modalidad</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, modalidad: 'HORAS' })}
                                className={`py-3 rounded-xl font-medium flex items-center justify-center gap-2 ${formData.modalidad === 'HORAS' ? 'bg-amber-500 text-slate-900' : 'bg-slate-800 text-slate-300'}`}
                            >
                                <FaClock /> 12 Horas
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, modalidad: 'DIAS' })}
                                className={`py-3 rounded-xl font-medium flex items-center justify-center gap-2 ${formData.modalidad === 'DIAS' ? 'bg-amber-500 text-slate-900' : 'bg-slate-800 text-slate-300'}`}
                            >
                                <FaCalendarAlt /> Por Días
                            </button>
                        </div>
                    </div>

                    {/* Tipos de Habitación */}
                    <div className="space-y-3">
                        {tiposOrdenados.map((tipo) => {
                            const tipoData = tiposAgrupados[tipo];
                            const isSelected = formData.tipoHabitacion === tipo;
                            const hayDisponibles = tipoData.disponibles > 0;

                            return (
                                <button
                                    key={tipo}
                                    onClick={() => handleSelectTipo(tipo)}
                                    disabled={!hayDisponibles}
                                    className={`w-full p-4 rounded-xl border text-left transition-all ${isSelected
                                        ? 'bg-amber-500/20 border-amber-500'
                                        : hayDisponibles
                                            ? 'bg-slate-900 border-slate-700 hover:border-slate-600'
                                            : 'bg-slate-900/50 border-slate-800 opacity-50 cursor-not-allowed'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${tipoColors[tipo]} flex items-center justify-center`}>
                                                <FaBed className="text-white text-lg" />
                                            </div>
                                            <div>
                                                <p className="text-white font-bold text-lg">{tipo}</p>
                                                <p className={`text-sm ${hayDisponibles ? 'text-emerald-400' : 'text-red-400'}`}>
                                                    {hayDisponibles
                                                        ? `${tipoData.disponibles} disponibles`
                                                        : 'Sin disponibilidad'
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-amber-400 font-bold text-xl">S/ {tipoData.precio}</p>
                                            <p className="text-slate-500 text-sm">
                                                {formData.modalidad === 'HORAS' ? '12 horas' : 'por noche'}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Noches (solo si es por días) */}
                    {formData.modalidad === 'DIAS' && (
                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Número de Noches</label>
                            <input
                                type="number"
                                value={formData.noches}
                                onChange={(e) => setFormData({ ...formData, noches: parseInt(e.target.value) || 1 })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white"
                                min={1}
                            />
                        </div>
                    )}

                    {/* Habitación asignada */}
                    {selectedHabitacion && (
                        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-emerald-400 font-medium">Habitación Asignada</p>
                                    <p className="text-white text-2xl font-bold">#{selectedHabitacion.numero}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-slate-400 text-sm">Total a pagar</p>
                                    <p className="text-3xl font-bold text-amber-400">S/ {total.toFixed(2)}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {formData.tipoHabitacion && !selectedHabitacion && (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
                            <FaTimes className="text-red-400 text-2xl mx-auto mb-2" />
                            <p className="text-red-400">No hay habitaciones disponibles de este tipo</p>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button
                            onClick={() => setStep(1)}
                            className="flex-1 px-4 py-3 bg-slate-700 text-white rounded-xl hover:bg-slate-600"
                        >
                            Atrás
                        </button>
                        <button
                            onClick={() => setStep(3)}
                            disabled={!formData.habitacionId}
                            className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold rounded-xl disabled:opacity-50"
                        >
                            Continuar
                        </button>
                    </div>
                </div>
            )}

            {/* Step 3: Pago */}
            {step === 3 && (
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <FaMoneyBillWave className="text-amber-400" /> Pago
                    </h2>

                    <div>
                        <label className="block text-slate-400 text-sm mb-2">Método de Pago</label>
                        <select
                            value={formData.metodoPago}
                            onChange={(e) => setFormData({ ...formData, metodoPago: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white"
                        >
                            <option value="EFECTIVO">Efectivo</option>
                            <option value="YAPE">Yape</option>
                            <option value="PLIN">Plin</option>
                            <option value="TRANSFERENCIA">Transferencia</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-slate-400 text-sm mb-2">Monto Pagado (S/)</label>
                        <input
                            type="number"
                            value={formData.montoPagado}
                            onChange={(e) => setFormData({ ...formData, montoPagado: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white"
                            placeholder={total.toFixed(2)}
                        />
                    </div>

                    {formData.metodoPago !== 'EFECTIVO' && (
                        <div>
                            <label className="block text-slate-400 text-sm mb-2">
                                Evidencia de Pago <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setEvidencia(e.target.files[0])}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white file:mr-4 file:rounded-lg file:border-0 file:bg-amber-500 file:px-4 file:py-2 file:text-slate-900"
                            />
                        </div>
                    )}

                    {/* Resumen */}
                    <div className="bg-slate-900 rounded-xl p-4 space-y-2">
                        <p className="text-slate-400 text-sm">Resumen</p>
                        <div className="flex justify-between text-white">
                            <span>Cliente:</span>
                            <span>{formData.nombre} {formData.apellido}</span>
                        </div>
                        <div className="flex justify-between text-white">
                            <span>Habitación:</span>
                            <span>#{selectedHabitacion?.numero} - {selectedHabitacion?.tipo}</span>
                        </div>
                        <div className="flex justify-between text-white">
                            <span>Modalidad:</span>
                            <span>{formData.modalidad === 'HORAS' ? '12 Horas' : `${formData.noches} noche(s)`}</span>
                        </div>
                        <div className="flex justify-between text-amber-400 font-bold text-lg pt-2 border-t border-slate-700">
                            <span>Total:</span>
                            <span>S/ {total.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => setStep(2)}
                            className="flex-1 px-4 py-3 bg-slate-700 text-white rounded-xl"
                        >
                            Atrás
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={loading || (formData.metodoPago !== 'EFECTIVO' && !evidencia)}
                            className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-400 to-emerald-600 text-slate-900 font-semibold rounded-xl disabled:opacity-50"
                        >
                            {loading ? 'Procesando...' : 'Confirmar Walk-In'}
                        </button>
                    </div>
                </div>
            )}

            {/* Step 4: Success */}
            {step === 4 && success && (
                <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-2xl p-8 text-center">
                    <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FaCheck className="text-3xl text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">¡Walk-In Exitoso!</h2>
                    <p className="text-slate-300 mb-6">{success.mensaje}</p>

                    <div className="bg-slate-900 rounded-xl p-4 mb-6 text-left space-y-2">
                        <div className="flex justify-between">
                            <span className="text-slate-400">Código:</span>
                            <span className="text-amber-400 font-bold">{success.codigoReserva}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400">Habitación:</span>
                            <span className="text-white">#{success.numeroHabitacion}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400">Total:</span>
                            <span className="text-emerald-400 font-bold">S/ {success.total}</span>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => navigate('/admin/reservas')}
                            className="flex-1 px-4 py-3 bg-slate-700 text-white rounded-xl"
                        >
                            Ver Reservas
                        </button>
                        <button
                            onClick={() => {
                                setStep(1);
                                setFormData({ nombre: '', apellido: '', dni: '', telefono: '', tipoHabitacion: '', habitacionId: '', modalidad: 'HORAS', noches: 1, metodoPago: 'EFECTIVO', montoPagado: '', notas: '' });
                                setSuccess(null);
                                loadHabitaciones();
                            }}
                            className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold rounded-xl"
                        >
                            Nuevo Walk-In
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
