import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import DataGeneratorForm from './components/DataGeneratorForm';
import AnalysisUploadForm from './components/AnalysisUploadForm';
import CalendarView from './components/CalendarView';
import { DatabaseZap, FileSpreadsheet, CalendarDays } from 'lucide-react';

function App() {
    const location = useLocation();

    const navs = [
        { path: '/', name: 'Generator', icon: DatabaseZap },
        { path: '/analysis', name: 'Analysis Engine', icon: FileSpreadsheet },
        { path: '/calendar', name: 'Operations Calendar', icon: CalendarDays },
    ];

    return (
        <div className="min-h-screen bg-slate-950 font-sans text-slate-200 selection:bg-indigo-500/30">
            {/* Dynamic Header */}
            <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        {/* Logo area */}
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                                <DatabaseZap size={22} className="text-white" />
                            </div>
                            <h1 className="text-xl font-bold tracking-tight text-white hidden sm:block">Nexus Analytics</h1>
                        </div>

                        {/* Navigation Tabs */}
                        <nav className="flex items-center gap-2">
                            {navs.map((nav) => {
                                const isActive = location.pathname === nav.path;
                                const Icon = nav.icon;
                                return (
                                    <Link
                                        key={nav.path}
                                        to={nav.path}
                                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                                ? 'bg-slate-800/80 text-white shadow-sm border border-slate-700/50'
                                                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                                            }`}
                                    >
                                        <Icon size={18} className={isActive ? 'text-indigo-400' : 'text-slate-500'} />
                                        <span className="hidden sm:block">{nav.name}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                </div>
            </header>

            {/* Main Content Render Layout */}
            <main className="pt-8 pb-16">
                <Routes>
                    <Route path="/" element={<DataGeneratorForm />} />
                    <Route path="/analysis" element={<AnalysisUploadForm />} />
                    <Route path="/calendar" element={<CalendarView />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
