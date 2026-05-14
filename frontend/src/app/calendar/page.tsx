'use client';

import { useEffect, useState } from 'react';
import { calendarApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, MapPin, FileText, Filter } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const EVENT_TYPES = [
  { value: 'all', label: 'All Events' },
  { value: 'deadline', label: 'Deadlines' },
  { value: 'meeting', label: 'Meetings' },
  { value: 'review', label: 'Reviews' },
  { value: 'hearing', label: 'Hearings' },
];

export default function CalendarPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [filterType, setFilterType] = useState('all');

  const fetchEvents = async () => {
    try {
      const res = await calendarApi.list({ month: currentMonth.getMonth() + 1, year: currentMonth.getFullYear() });
      setEvents(res.data || res || []);
    } catch { /* placeholder */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEvents(); }, [currentMonth]);

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));

  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

  const filtered = filterType === 'all' ? events : events.filter((e: any) => e.type === filterType);

  const getEventColor = (type: string) => {
    switch (type) {
      case 'deadline': return 'bg-red-100 text-red-700 border-red-200';
      case 'meeting': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'review': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'hearing': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
        <p className="text-gray-500 mt-1">Track deadlines, meetings, and review hearings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-lg"><ChevronLeft size={20} /></button>
            <h3 className="text-lg font-semibold">{monthName}</h3>
            <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg"><ChevronRight size={20} /></button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="text-xs font-medium text-gray-500 py-2">{d}</div>
            ))}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-24 bg-gray-50 rounded-lg" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayEvents = filtered.filter((e: any) => {
                const d = new Date(e.date);
                return d.getDate() === day && d.getMonth() === currentMonth.getMonth();
              });
              return (
                <div key={day} className="h-24 border border-gray-100 rounded-lg p-1 hover:border-cdc-300 transition-colors overflow-hidden">
                  <span className="text-sm font-medium text-gray-700">{day}</span>
                  {dayEvents.slice(0, 2).map((e: any, idx: number) => (
                    <div key={idx} className={`text-xs px-1 rounded mt-0.5 truncate ${getEventColor(e.type)}`}>
                      {e.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && <div className="text-xs text-gray-400 px-1">+{dayEvents.length - 2} more</div>}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card">
            <div className="card-header"><h3 className="text-lg font-semibold">Upcoming Events</h3></div>
            <div className="card-body space-y-3">
              <div className="flex gap-2 flex-wrap">
                {EVENT_TYPES.map((t) => (
                  <button key={t.value}
                    className={`text-xs px-2 py-1 rounded-full ${filterType === t.value ? 'bg-cdc-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                    onClick={() => setFilterType(t.value)}>
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="divide-y">
                {filtered.slice(0, 5).map((event: any) => (
                  <Link key={event.id} href={`/calendar/${event.id}`} className="block py-3 hover:bg-gray-50 -mx-3 px-3 rounded-lg">
                    <div className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{event.title}</p>
                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                          <Clock size={12} /> {formatDate(event.date)}
                          {event.location && <><MapPin size={12} /> {event.location}</>}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getEventColor(event.type)}`}>{event.type}</span>
                    </div>
                  </Link>
                ))}
                {filtered.length === 0 && (
                  <p className="text-sm text-gray-400 py-4 text-center">No events this month</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
