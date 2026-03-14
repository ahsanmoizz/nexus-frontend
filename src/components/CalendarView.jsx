import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, User, X } from 'lucide-react';

const CalendarView = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState(null);

    useEffect(() => {
        fetchEvents();
    }, [currentDate]);

    const fetchEvents = async () => {
        setLoading(true);
        try {
            const year = format(currentDate, 'yyyy');
            const month = format(currentDate, 'M');
            // Fetching entire month's events
            const res = await axios.get(`https://student.curnce.com/api/events?year=${year}&month=${month}`);
            setEvents(res.data.data || []);
        } catch (error) {
            console.error("Failed fetching calendar events", error);
        } finally {
            setLoading(false);
        }
    };

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    // Calendar Grid Logic
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Get matching events for a specific day
    const getEventsForDay = (date) => {
        return events.filter(e => isSameDay(new Date(e.eventDate), date));
    };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-6 animate-in fade-in duration-500">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[700px]">

                {/* Main Calendar Space */}
                <div className="flex-1 flex flex-col p-6 lg:p-10 border-r border-slate-800 relative">

                    {loading && (
                        <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm z-10 flex items-center justify-center">
                            <span className="animate-spin h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full"></span>
                        </div>
                    )}

                    {/* Calendar Header Control */}
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                                {format(currentDate, 'MMMM yyyy')}
                            </h2>
                            <p className="text-slate-500 mt-1 flex items-center gap-2 text-sm">
                                <CalendarIcon size={16} /> Operational Timeline Overview
                            </p>
                        </div>

                        <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-2xl border border-slate-700">
                            <button onClick={prevMonth} className="px-3 py-2 rounded-xl hover:bg-slate-700 text-slate-300 transition-colors">
                                <ChevronLeft size={20} />
                            </button>
                            <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
                                Today
                            </button>
                            <button onClick={nextMonth} className="px-3 py-2 rounded-xl hover:bg-slate-700 text-slate-300 transition-colors">
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Days Setup */}
                    <div className="grid grid-cols-7 gap-px mb-2 text-center">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="text-xs uppercase tracking-widest font-semibold text-slate-500 py-2">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Grid Map */}
                    <div className="grid grid-cols-7 auto-rows-fr gap-2 lg:gap-3 flex-1">
                        {daysInMonth.map((day, dayIdx) => {
                            const dayEvents = getEventsForDay(day);
                            const hasEvents = dayEvents.length > 0;
                            const todayStyles = isToday(day) ? 'bg-indigo-600/20 border-indigo-500/50' : 'bg-slate-800/40 border-slate-800 hover:border-slate-600';

                            return (
                                <div
                                    key={day.toString()}
                                    onClick={() => hasEvents && setSelectedEvent(dayEvents[0])}
                                    className={`min-h-[80px] p-2 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${todayStyles} ${hasEvents ? 'ring-1 ring-inset ring-blue-500/30 hover:ring-blue-500/50 hover:bg-slate-800' : 'opacity-80 hover:opacity-100'}`}
                                    style={{
                                        // Offset first day of month to proper column setup
                                        gridColumnStart: dayIdx === 0 ? day.getDay() + 1 : 'auto'
                                    }}
                                >
                                    <div className="flex justify-between items-start">
                                        <span className={`text-sm font-medium ${isToday(day) ? 'text-indigo-400' : 'text-slate-300'}`}>
                                            {format(day, 'd')}
                                        </span>
                                        {hasEvents && (
                                            <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></span>
                                        )}
                                    </div>

                                    {/* Event Indicators */}
                                    <div className="mt-2 flex flex-col gap-1 w-full relative z-10">
                                        {dayEvents.map(evt => (
                                            <div key={evt._id} className="text-[10px] font-medium truncate px-1.5 py-1 bg-blue-500/20 text-blue-300 rounded border border-blue-500/30">
                                                {evt.eventName}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Selected Event Details Sidebar */}
                <div className={`w-full md:w-96 lg:w-[450px] bg-slate-900 border-l border-slate-800 flex flex-col transition-all duration-300 ${selectedEvent ? 'translate-x-0' : 'hidden md:flex md:opacity-50 md:grayscale pointer-events-none'}`}>

                    {selectedEvent ? (
                        <div className="p-8 h-full flex flex-col animate-in slide-in-from-right-8 duration-300">
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-1 block">
                                        {format(new Date(selectedEvent.eventDate), 'EEEE, MMM do')}
                                    </span>
                                    <h3 className="text-3xl font-extrabold text-white">
                                        {selectedEvent.eventName}
                                    </h3>
                                </div>
                                <button onClick={() => setSelectedEvent(null)} className="md:hidden text-slate-500 hover:text-white p-2">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center gap-3 text-slate-300 bg-slate-800/50 p-3 rounded-xl border border-slate-700/50">
                                    <Clock className="text-slate-400" size={18} />
                                    <span className="font-medium">{selectedEvent.timeRange}</span>
                                </div>
                                {selectedEvent.subName && (
                                    <div className="flex items-center gap-3 text-slate-300 bg-slate-800/50 p-3 rounded-xl border border-slate-700/50">
                                        <User className="text-slate-400" size={18} />
                                        <span className="font-medium">{selectedEvent.subName}</span>
                                    </div>
                                )}
                            </div>

                            {/* Visual Data Maps */}
                            <div className="flex-1 overflow-auto">
                                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Targeted Asset Matrix</h4>
                                <div className="grid grid-cols-2 gap-3">
                                    {selectedEvent.selectedData && selectedEvent.selectedData[0]?.combinationValues.map((val, idx) => {
                                        const img = selectedEvent.selectedData[0].imageLinks[idx];
                                        return (
                                            <div key={idx} className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden flex flex-col group relative">
                                                <div className="aspect-[4/3] bg-slate-900 relative">
                                                    {img ? (
                                                        <img src={img} alt={val} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" onError={(e) => e.target.style.display = 'none'} />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-slate-600">No Image</div>
                                                    )}
                                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900 to-transparent h-1/2"></div>
                                                </div>
                                                <div className="absolute bottom-0 w-full p-3 font-semibold text-white tracking-widest truncate">
                                                    {val}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500 space-y-4">
                            <CalendarIcon size={48} className="opacity-20" />
                            <p className="text-lg">Select an active event from the calendar grid to view operational details and matrix assets.</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default CalendarView;
