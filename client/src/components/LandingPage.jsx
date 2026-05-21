import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, CreditCard, Smartphone, Menu, X, Leaf, TrendingUp, Users, Landmark } from 'lucide-react';
import logo from '../assets/logo.png';

const Navbar = () => {
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <nav className="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    <Link to="/" className="flex items-center gap-2">
                        <img src={logo} alt="Kisan Bank Logo" className="h-10 w-auto" />
                        <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">
                            Kisan Bank
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center gap-8">
                        <Link to="/" className="text-gray-600 hover:text-primary font-medium">Home</Link>
                        <Link to="/about" className="text-gray-600 hover:text-primary font-medium">About</Link>
                        <Link to="/loans" className="text-gray-600 hover:text-primary font-medium">Loan Services</Link>
                        <Link to="/contact" className="text-gray-600 hover:text-primary font-medium">Contact</Link>
                        <Link to="/login" className="text-gray-600 hover:text-primary font-medium">Login</Link>
                        <Link to="/register" className="btn-primary">Get Started</Link>
                    </div>

                    <div className="md:hidden">
                        <button onClick={() => setIsOpen(!isOpen)}>{isOpen ? <X /> : <Menu />}</button>
                    </div>
                </div>
            </div>

            {isOpen && (
                <div className="md:hidden bg-white border-t p-4 flex flex-col gap-4">
                    <Link to="/" className="text-gray-600">Home</Link>
                    <Link to="/login" className="text-gray-600">Login</Link>
                    <Link to="/register" className="text-primary font-bold">Register</Link>
                </div>
            )}
        </nav>
    );
};

const LandingPage = () => {
    const rates = [
        { label: 'Savings Rate', value: '4.00% p.a.' },
        { label: 'FD (1 Year)', value: '7.25% p.a.' },
        { label: 'FD (3 Year)', value: '7.50% p.a.' },
        { label: 'Home Loan', value: '8.75% p.a.' },
        { label: 'Personal Loan', value: '10.50% p.a.' },
        { label: 'Kisan Credit Card', value: '9.00% p.a.' },
        { label: 'Gold Loan', value: '9.50% p.a.' },
        { label: 'MCLR', value: '8.45%' },
        { label: 'USD/INR', value: '₹83.42' },
        { label: 'Repo Rate', value: '6.50% (RBI)' },
    ];
    return (
        <div className="min-h-screen">
            <Navbar />

            {/* Live Rate Ticker */}
            <div className="bg-blue-950 border-b border-blue-900 py-2 overflow-hidden">
                <div className="flex items-center gap-3">
                    <span className="bg-secondary text-blue-900 text-[10px] font-black px-3 py-1 uppercase tracking-widest flex-shrink-0 ml-4 rounded-sm">LIVE RATES</span>
                    <div className="overflow-hidden flex-1">
                        <div className="flex gap-8 animate-marquee whitespace-nowrap w-max" style={{ animation: 'marquee 30s linear infinite' }}>
                            {[...rates, ...rates].map((r, i) => (
                                <span key={i} className="text-xs text-blue-200 flex items-center gap-2 flex-shrink-0">
                                    <span className="text-blue-400 font-bold">{r.label}</span>
                                    <span className="text-green-400 font-black">{r.value}</span>
                                    <span className="text-blue-700 mx-1">|</span>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
                <style>{`@keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
            </div>

            {/* Hero Section with Farmer Background */}
            <section
                className="relative text-white py-32 px-4"
                style={{
                    backgroundImage: `url('/farmers-hero.png')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                }}
            >
                {/* Dark gradient overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/85 to-blue-800/60"></div>

                <div className="relative max-w-7xl mx-auto flex flex-col items-center text-center">
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
                        Banking for Every <span className="text-secondary">Indian Farmer</span>
                    </h1>
                    <p className="text-lg md:text-xl text-blue-100 max-w-2xl mb-10">
                        Empowering farmers and small businesses with modern financial solutions. Secure, fast, and accessible everywhere across rural India.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link to="/register" className="btn-secondary text-lg px-8 py-3">Open an Account</Link>
                        <Link to="/login" className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-8 py-3 rounded-lg border border-white/30 transition-all">Login Now</Link>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-3 gap-8 mt-16 pt-8 border-t border-white/20 w-full max-w-2xl">
                        <div className="text-center">
                            <p className="text-3xl font-bold text-secondary">50K+</p>
                            <p className="text-blue-200 text-sm mt-1">Farmers Served</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-bold text-secondary">₹200Cr+</p>
                            <p className="text-blue-200 text-sm mt-1">Loans Disbursed</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-bold text-secondary">500+</p>
                            <p className="text-blue-200 text-sm mt-1">Villages Covered</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Crops / Agriculture Section */}
            <section
                className="relative py-24 px-4"
                style={{
                    backgroundImage: `url('/crops-bg.png')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundAttachment: 'fixed',
                }}
            >
                <div className="absolute inset-0 bg-white/88"></div>
                <div className="relative max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <span className="text-secondary font-bold text-sm uppercase tracking-wider">Designed for Agriculture</span>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mt-2">Our Premium Services</h2>
                        <p className="text-gray-500 mt-3 max-w-xl mx-auto">Built specifically for the needs of farmers and rural communities across India.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="card text-center hover:scale-105 transition-transform hover:shadow-xl">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <ShieldCheck className="w-8 h-8 text-secondary" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">Savings Account</h3>
                            <p className="text-gray-600">High interest rates with zero balance requirements for farmers.</p>
                        </div>
                        <div className="card text-center hover:scale-105 transition-transform hover:shadow-xl">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Smartphone className="w-8 h-8 text-primary" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">Online Banking</h3>
                            <p className="text-gray-600">Manage your money 24/7 with our secure mobile and web app.</p>
                        </div>
                        <div className="card text-center hover:scale-105 transition-transform hover:shadow-xl">
                            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CreditCard className="w-8 h-8 text-accent" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">Kisan Loans</h3>
                            <p className="text-gray-600">Quick appraisal and low-interest agricultural and personal loans.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Digital Banking Services Section */}
            <section className="py-12 px-4 bg-gray-50/50">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4">
                            <span className="bg-blue-600 text-white text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider">New Features</span>
                        </div>

                        <div className="mb-8">
                            <h3 className="text-2xl font-bold text-gray-800">Digital Banking Services</h3>
                            <p className="text-gray-500 text-sm mt-1">Convenient 24/7 digital payments and services at your fingertips.</p>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {[
                                { label: 'BILL PAY', icon: Landmark, color: 'text-orange-500', bg: 'bg-orange-50', desc: 'Electricity, Water, Gas' },
                                { label: 'RECHARGE', icon: Smartphone, color: 'text-blue-500', bg: 'bg-blue-50', desc: 'Mobile & DTH' },
                                { label: 'INSURANCE', icon: ShieldCheck, color: 'text-green-500', bg: 'bg-green-50', desc: 'Crop & Life' },
                                { label: 'TAX (GST)', icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-50', desc: 'Direct & Indirect' },
                            ].map((s, i) => {
                                const Icon = s.icon;
                                return (
                                    <div key={i} className="flex flex-col items-center p-4 md:p-6 rounded-2xl border border-gray-50 hover:border-primary/20 hover:bg-gray-50 transition-all group cursor-pointer">
                                        <div className={`w-12 h-12 md:w-16 md:h-16 ${s.bg} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                            <Icon className={`w-6 h-6 md:w-8 md:h-8 ${s.color}`} />
                                        </div>
                                        <span className="text-xs md:text-sm font-bold text-gray-800 uppercase tracking-wide">{s.label}</span>
                                        <span className="text-[10px] text-gray-400 mt-1 hidden md:block">{s.desc}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Kisan Bank */}
            <section className="bg-gray-900 text-white py-20 px-4">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div>
                        <span className="text-secondary font-bold text-sm uppercase tracking-wider">Why Choose Us</span>
                        <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-6">Banking That Understands <span className="text-secondary">the Soil</span></h2>
                        <div className="space-y-4">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Leaf className="text-secondary w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-bold">Seasonal Loan Flexibility</h4>
                                    <p className="text-gray-400 text-sm">Repayment schedules aligned with harvest cycles, not calendar months.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <TrendingUp className="text-blue-400 w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-bold">Crop Insurance Integration</h4>
                                    <p className="text-gray-400 text-sm">Linked with PM Fasal Bima Yojana for seamless claim processing.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Users className="text-green-400 w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-bold">Village Banking Networks</h4>
                                    <p className="text-gray-400 text-sm">Local agents in 500+ villages for doorstep banking services.</p>
                                </div>
                            </div>
                        </div>
                        <Link to="/register" className="btn-secondary inline-block mt-8 px-8 py-3 text-lg">Join Kisan Bank Today</Link>
                    </div>
                    <div className="rounded-2xl overflow-hidden shadow-2xl">
                        <img src="/farmers-hero.png" alt="Farmers using Kisan Bank" className="w-full h-80 object-cover" />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12 px-4 border-t border-gray-800">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            <Landmark className="text-secondary w-6 h-6" />
                            <span className="text-xl font-bold">Kisan Bank</span>
                        </div>
                        <p className="text-gray-400 max-w-sm">
                            Your partner in agricultural growth and financial stability. Providing secure digital banking since 2026.
                        </p>
                        <div className="flex items-center gap-2 mt-4">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse inline-block"></span>
                            <span className="text-green-400 text-xs">All systems operational</span>
                        </div>
                    </div>
                    <div>
                        <h4 className="font-bold mb-4">Quick Links</h4>
                        <ul className="text-gray-400 space-y-2">
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/login">Login</Link></li>
                            <li><Link to="/register">Open Account</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold mb-4">Contact Us</h4>
                        <p className="text-gray-400">123 Bank Street, Rural Valley</p>
                        <a href="mailto:msaabhiram@gmail.com" className="text-gray-400 block hover:text-white transition">msaabhiram@gmail.com</a>
                        <p className="text-gray-400">8074526877</p>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
                    &copy; 2026 Kisan Bank. All rights reserved. Secure &amp; Trusted Digital Banking for Farmers.
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
