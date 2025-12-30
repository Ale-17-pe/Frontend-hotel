import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaSpa, FaUtensils, FaShieldAlt, FaCrown, FaFacebookF, FaInstagram, FaTwitter, FaBed, FaSignInAlt, FaUserPlus, FaBars, FaCheck, FaTimes } from 'react-icons/fa';

export default function Home() {
    const { isAuthenticated, user } = useAuth();
    const [tiposHabitacion, setTiposHabitacion] = useState([]);
    const [loadingTipos, setLoadingTipos] = useState(true);

    useEffect(() => {
        fetch('/api/habitaciones/tipos-disponibles')
            .then(res => res.ok ? res.json() : [])
            .then(data => setTiposHabitacion(Array.isArray(data) ? data : []))
            .catch(() => setTiposHabitacion([]))
            .finally(() => setLoadingTipos(false));
    }, []);

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Navbar */}
            <nav className="bg-slate-900 sticky top-0 z-50 border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <Link to="/" className="flex items-center gap-2">
                            <FaCrown className="text-amber-500 text-2xl" />
                            <span className="text-xl font-bold text-white">Hotel El Silencio</span>
                        </Link>

                        <div className="hidden md:flex items-center gap-6">
                            <Link to="/habitaciones" className="flex items-center gap-2 text-slate-300 hover:text-amber-400 transition-colors">
                                <FaBed /> Habitaciones
                            </Link>
                            <a href="#features" className="text-slate-300 hover:text-amber-400 transition-colors">
                                Servicios
                            </a>
                            <a href="#testimonials" className="text-slate-300 hover:text-amber-400 transition-colors">
                                Testimonios
                            </a>

                            {isAuthenticated ? (
                                <div className="relative group">
                                    <button className="flex items-center gap-2 text-slate-300 hover:text-amber-400 transition-colors py-2">
                                        <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-slate-900 font-bold">
                                            {user?.nombre?.charAt(0) || user?.username?.charAt(0) || 'U'}
                                        </div>
                                        <span>{user?.nombre || user?.username || 'Mi Cuenta'}</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>

                                    <div className="absolute right-0 top-full mt-1 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                        <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-amber-400 transition-colors rounded-t-xl">
                                            <FaBed /> Mis Reservas
                                        </Link>
                                        <Link to="/habitaciones" className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-amber-400 transition-colors">
                                            <FaBed /> Reservar
                                        </Link>
                                        <button
                                            onClick={() => {
                                                localStorage.removeItem('token');
                                                localStorage.removeItem('user');
                                                window.location.href = '/';
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-slate-800 transition-colors rounded-b-xl"
                                        >
                                            <FaSignInAlt className="rotate-180" /> Cerrar Sesión
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <Link to="/login" className="flex items-center gap-2 text-slate-300 hover:text-amber-400 transition-colors">
                                        <FaSignInAlt /> Iniciar Sesión
                                    </Link>
                                    <Link to="/registro" className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
                                        <FaUserPlus /> Registrarse
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Mobile menu button */}
                        <button className="md:hidden text-white p-2">
                            <FaBars className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-[600px] flex items-center justify-center text-center overflow-hidden">
                {/* Background Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: `url('https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80')`
                    }}
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/70 to-slate-900/90" />

                {/* Content */}
                <div className="relative z-10 max-w-4xl mx-auto px-4">
                    <h1 className="text-5xl md:text-7xl font-bold mb-6">
                        <span className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                            Hotel El Silencio
                        </span>
                    </h1>
                    <p className="text-xl md:text-2xl text-slate-200 mb-8 font-light">
                        Donde el lujo se encuentra con la tranquilidad
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/habitaciones" className="btn-primary text-lg py-4 px-8">
                            Descubrir Habitaciones
                        </Link>
                        <Link to="/login" className="btn-secondary text-lg py-4 px-8 border-white/30 hover:bg-white/10">
                            Reservar Ahora
                        </Link>
                    </div>
                </div>

                {/* Scroll indicator */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
                    <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-slate-900 mb-4">
                            Nuestras Distinciones
                        </h2>
                        <div className="w-20 h-1 bg-amber-500 mx-auto rounded-full" />
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={<FaSpa className="text-5xl text-amber-500" />}
                            title="Bienestar Total"
                            description="Disfruta de nuestro spa de clase mundial y servicios de wellness diseñados para tu relajación absoluta."
                        />
                        <FeatureCard
                            icon={<FaUtensils className="text-5xl text-amber-500" />}
                            title="Gastronomía Excepcional"
                            description="Saborea la excelencia culinaria en nuestros restaurantes con chefs de renombre internacional."
                        />
                        <FeatureCard
                            icon={<FaShieldAlt className="text-5xl text-amber-500" />}
                            title="Privacidad Garantizada"
                            description="Experimenta la discreción y seguridad que nos caracteriza en un ambiente de completa serenidad."
                        />
                    </div>
                </div>
            </section>

            {/* Room Preview */}
            <section className="py-20 bg-slate-100">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-slate-900 mb-4">
                            Nuestras Habitaciones
                        </h2>
                        <div className="w-20 h-1 bg-amber-500 mx-auto rounded-full" />
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {loadingTipos ? (
                            <div className="col-span-3 flex justify-center py-12">
                                <div className="animate-spin w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full"></div>
                            </div>
                        ) : tiposHabitacion.length > 0 ? (
                            tiposHabitacion.map((tipo, idx) => (
                                <RoomCard
                                    key={idx}
                                    image={tipo.imagenUrl || `https://images.unsplash.com/photo-163104930726${idx}?auto=format&fit=crop&w=500&q=80`}
                                    type={tipo.tipo}
                                    price={tipo.precio}
                                    description={tipo.descripcion || 'Comodidad excepcional'}
                                    disponibles={tipo.disponibles}
                                    hayDisponibles={tipo.hayDisponibles}
                                />
                            ))
                        ) : (
                            <>
                                <RoomCard
                                    image="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=500&q=80"
                                    type="Simple"
                                    price="80"
                                    description="Comodidad esencial para el viajero moderno"
                                    disponibles={0}
                                    hayDisponibles={false}
                                />
                                <RoomCard
                                    image="https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=500&q=80"
                                    type="Doble"
                                    price="120"
                                    description="Espacio amplio para compartir momentos"
                                    disponibles={0}
                                    hayDisponibles={false}
                                />
                                <RoomCard
                                    image="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=500&q=80"
                                    type="Suite"
                                    price="200"
                                    description="Lujo incomparable para huéspedes exigentes"
                                    disponibles={0}
                                    hayDisponibles={false}
                                />
                            </>
                        )}
                    </div>

                    <div className="text-center mt-12">
                        <Link to="/habitaciones" className="btn-primary text-lg py-3 px-8">
                            Ver Todas las Habitaciones
                        </Link>
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <section id="testimonials" className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-slate-900 mb-4">
                            Lo que dicen nuestros huéspedes
                        </h2>
                        <div className="w-20 h-1 bg-amber-500 mx-auto rounded-full" />
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        <TestimonialCard
                            text="Una experiencia verdaderamente rejuvenecedora. El personal entendió perfectamente mi necesidad de silencio y privacidad. ¡Volveré pronto!"
                            author="Elena Martínez"
                            location="Barcelona"
                        />
                        <TestimonialCard
                            text="El equilibrio perfecto entre lujo y tranquilidad. Las habitaciones son exquisitas y el ambiente de serenidad es palpable en cada rincón."
                            author="Javier Rodríguez"
                            location="Madrid"
                        />
                    </div>
                </div>
            </section >

            {/* CTA Section */}
            < section className="py-20 bg-gradient-to-r from-slate-900 to-slate-800" >
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <h2 className="text-4xl font-bold text-white mb-6">
                        Experimenta el verdadero descanso
                    </h2>
                    <p className="text-xl text-slate-300 mb-8">
                        Reserva tu estancia en el refugio de tranquilidad más exclusivo
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/habitaciones" className="btn-primary text-lg py-4 px-8">
                            Ver Habitaciones
                        </Link>
                        <Link to="/login" className="btn-secondary text-lg py-4 px-8 border-white/30 text-white hover:bg-white/10">
                            Iniciar Sesión
                        </Link>
                    </div>
                </div>
            </section >

            {/* Footer */}
            < footer className="bg-slate-950 text-slate-400 py-12" >
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <div className="flex justify-center gap-6 mb-8">
                        <SocialIcon icon="facebook" />
                        <SocialIcon icon="instagram" />
                        <SocialIcon icon="twitter" />
                    </div>
                    <p className="mb-2">© 2025 Hotel El Silencio. Todos los derechos reservados.</p>
                    <p className="text-sm text-slate-500">Av. La Tranquilidad 123, Lima, Perú</p>
                </div>
            </footer >
        </div >
    );
}

function FeatureCard({ icon, title, description }) {
    return (
        <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-slate-100">
            <div className="mb-6">{icon}</div>
            <h3 className="text-xl font-bold text-slate-900 mb-4">{title}</h3>
            <p className="text-slate-600 leading-relaxed">{description}</p>
        </div>
    );
}

function RoomCard({ image, type, price, description, disponibles, hayDisponibles }) {
    return (
        <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div className="h-48 overflow-hidden relative">
                <img src={image} alt={type} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                {/* Badge de disponibilidad */}
                <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 ${hayDisponibles ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                    {hayDisponibles ? <FaCheck /> : <FaTimes />}
                    {hayDisponibles ? 'Disponible' : 'No Disponible'}
                </div>
            </div>
            <div className="p-6">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-xl font-bold text-slate-900">{type}</h3>
                    <span className="text-amber-600 font-bold">S/ {price}</span>
                </div>
                <p className="text-slate-600 text-sm">{description}</p>
                {hayDisponibles && disponibles > 0 && (
                    <p className="text-emerald-600 text-xs mt-2">{disponibles} habitación(es) disponible(s)</p>
                )}
            </div>
        </div>
    );
}

function TestimonialCard({ text, author, location }) {
    return (
        <div className="bg-slate-50 rounded-2xl p-8 relative">
            <div className="absolute top-4 left-6 text-6xl text-amber-400/20 font-serif">"</div>
            <p className="text-slate-700 italic mb-6 relative z-10 leading-relaxed">{text}</p>
            <p className="font-semibold text-slate-900">
                — {author}, <span className="text-slate-500 font-normal">{location}</span>
            </p>
        </div>
    );
}

function SocialIcon({ icon }) {
    const icons = {
        facebook: <FaFacebookF />,
        instagram: <FaInstagram />,
        twitter: <FaTwitter />,
    };

    return (
        <a href="#" className="text-amber-500 hover:text-amber-400 transition-colors text-xl">
            {icons[icon]}
        </a>
    );
}
