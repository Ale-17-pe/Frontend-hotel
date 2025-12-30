import { useState, useEffect } from 'react';
import {
    FaUsers, FaPlus, FaEdit, FaTrash, FaKey, FaUserShield, FaUserTie,
    FaUser, FaSearch, FaTimes, FaCheck, FaEnvelope, FaCopy
} from 'react-icons/fa';

const API_BASE = '/api/usuarios';

export default function GestionUsuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [newPassword, setNewPassword] = useState(null);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        username: '',
        email: '',
        password: '',
        rol: 'RECEPCIONISTA'
    });

    useEffect(() => {
        loadUsuarios();
    }, []);

    const getToken = () => localStorage.getItem('token');

    const loadUsuarios = async () => {
        try {
            const response = await fetch(API_BASE, {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (!response.ok) throw new Error('Error al cargar usuarios');
            const data = await response.json();
            setUsuarios(data);
        } catch (error) {
            console.error('Error:', error);
            setError('Error al cargar usuarios');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const url = editing ? `${API_BASE}/${editing.id}` : API_BASE;
            const method = editing ? 'PUT' : 'POST';
            const body = editing
                ? { username: form.username, email: form.email, rol: form.rol }
                : form;

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify(body)
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.message || 'Error al guardar');
            }

            setShowModal(false);
            setEditing(null);
            setForm({ username: '', email: '', password: '', rol: 'RECEPCIONISTA' });
            loadUsuarios();
        } catch (error) {
            setError(error.message);
        }
    };

    const handleEdit = (usuario) => {
        setEditing(usuario);
        setForm({
            username: usuario.username,
            email: usuario.email,
            password: '',
            rol: usuario.rol
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('¿Eliminar este usuario permanentemente?')) return;

        try {
            const response = await fetch(`${API_BASE}/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (!response.ok) throw new Error('Error al eliminar');
            loadUsuarios();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleResetPassword = async (id) => {
        if (!confirm('¿Resetear la contraseña de este usuario?')) return;

        try {
            const response = await fetch(`${API_BASE}/${id}/reset-password`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            const data = await response.json();
            setNewPassword(data);
        } catch (error) {
            alert('Error al resetear contraseña');
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        alert('Copiado al portapapeles');
    };

    const filteredUsuarios = usuarios.filter(u =>
        u.username.toLowerCase().includes(busqueda.toLowerCase()) ||
        u.email.toLowerCase().includes(busqueda.toLowerCase())
    );

    const rolColors = {
        'ADMINISTRADOR': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
        'RECEPCIONISTA': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        'CLIENTE': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    };

    const rolIcons = {
        'ADMINISTRADOR': <FaUserShield />,
        'RECEPCIONISTA': <FaUserTie />,
        'CLIENTE': <FaUser />,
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
                        <FaUsers className="text-amber-400" /> Gestión de Usuarios
                    </h1>
                    <p className="text-slate-400">{usuarios.length} usuarios en el sistema</p>
                </div>

                <button
                    onClick={() => { setShowModal(true); setEditing(null); setForm({ username: '', email: '', password: '', rol: 'RECEPCIONISTA' }); }}
                    className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold rounded-xl hover:from-amber-300 hover:to-amber-500 transition-all"
                >
                    <FaPlus /> Nuevo Usuario
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                    type="text"
                    placeholder="Buscar por username o email..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
            </div>

            {/* Users Grid */}
            <div className="grid gap-4">
                {filteredUsuarios.map((usuario) => (
                    <div
                        key={usuario.id}
                        className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${rolColors[usuario.rol]}`}>
                                {rolIcons[usuario.rol]}
                            </div>
                            <div>
                                <p className="text-white font-medium text-lg">{usuario.username}</p>
                                <div className="flex items-center gap-2 text-slate-400 text-sm">
                                    <FaEnvelope /> {usuario.email}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${rolColors[usuario.rol]}`}>
                                {usuario.rol}
                            </span>

                            <button
                                onClick={() => handleResetPassword(usuario.id)}
                                className="p-2 bg-amber-500/20 text-amber-400 rounded-lg hover:bg-amber-500/30 transition-colors"
                                title="Resetear contraseña"
                            >
                                <FaKey />
                            </button>

                            <button
                                onClick={() => handleEdit(usuario)}
                                className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                                title="Editar"
                            >
                                <FaEdit />
                            </button>

                            <button
                                onClick={() => handleDelete(usuario.id)}
                                className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                                title="Eliminar"
                            >
                                <FaTrash />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredUsuarios.length === 0 && (
                <div className="text-center py-12 bg-slate-800/50 border border-slate-700 rounded-2xl">
                    <FaUsers className="text-4xl text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-500">No se encontraron usuarios</p>
                </div>
            )}

            {/* Modal Crear/Editar */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setShowModal(false)} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md">
                        <button
                            onClick={() => setShowModal(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white"
                        >
                            <FaTimes />
                        </button>

                        <h3 className="text-xl font-bold text-white mb-4">
                            {editing ? 'Editar Usuario' : 'Nuevo Usuario'}
                        </h3>

                        {error && (
                            <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-2 rounded-xl mb-4">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Username *</label>
                                <input
                                    type="text"
                                    value={form.username}
                                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Email *</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                                    required
                                />
                            </div>

                            {!editing && (
                                <div>
                                    <label className="block text-slate-400 text-sm mb-2">Contraseña *</label>
                                    <input
                                        type="password"
                                        value={form.password}
                                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                                        required={!editing}
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Rol *</label>
                                <select
                                    value={form.rol}
                                    onChange={(e) => setForm({ ...form, rol: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                                >
                                    <option value="ADMINISTRADOR">Administrador</option>
                                    <option value="RECEPCIONISTA">Recepcionista</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="w-full px-4 py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold rounded-xl hover:from-amber-300 hover:to-amber-500 transition-all"
                            >
                                {editing ? 'Guardar Cambios' : 'Crear Usuario'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Nueva Contraseña */}
            {newPassword && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setNewPassword(null)} />
                    <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md text-center">
                        <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaCheck className="text-3xl text-emerald-400" />
                        </div>

                        <h3 className="text-xl font-bold text-white mb-2">Contraseña Reseteada</h3>
                        <p className="text-slate-400 mb-4">{newPassword.mensaje}</p>

                        <div className="bg-slate-800 rounded-xl p-4 flex items-center justify-between mb-4">
                            <code className="text-amber-400 text-lg font-mono">{newPassword.nuevaPassword}</code>
                            <button
                                onClick={() => copyToClipboard(newPassword.nuevaPassword)}
                                className="p-2 bg-amber-500/20 text-amber-400 rounded-lg hover:bg-amber-500/30"
                            >
                                <FaCopy />
                            </button>
                        </div>

                        <button
                            onClick={() => setNewPassword(null)}
                            className="px-6 py-2 bg-slate-700 text-white rounded-xl hover:bg-slate-600"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
