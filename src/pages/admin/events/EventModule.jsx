import React, { useState, useEffect } from 'react';
import { PlusCircle, Calendar as CalendarIcon, Edit, Trash2, Info, CheckCircle, XCircle } from 'lucide-react';
import Calendar from './Calendar';
import AddEvent from './AddEvent';
import EventDetails from './EventDetails';
import axios from 'axios';
import { useLanguage } from '../../../contexts/LanguageContext';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

const EventModule = () => {
    const { isEnglish } = useLanguage();
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);
    const [allEvents, setAllEvents] = useState([]);

    const content = {
        en: {
            moduleTitle: 'Event Calendar',
            addEvent: 'Add Event',
            eventsOn: (date) => `Events on ${date}`,
            upcomingEvents: 'Upcoming Events',
            noEventsDate: 'No events for this date.',
            selectDate: 'Select a date or see list below.',
            allEvents: 'All Events',
            noEventsYet: 'No events added yet. Click "Add Event" to get started!',
            viewDetails: 'View details',
            editEvent: 'Edit event',
            deleteEvent: 'Delete event',
            confirmDelete: 'Are you sure you want to delete this event?',
            dateRange: (startDate, endDate) => `${startDate} - ${endDate}`,
            failedToFetch: 'Failed to fetch events',
            failedToDelete: 'Failed to delete event',
            eventTypeLabel: (type) => `(${type})`,
        },
        te: {
            moduleTitle: 'కార్యక్రమాల క్యాలెండర్',
            addEvent: 'కార్యక్రమాన్ని జోడించండి',
            eventsOn: (date) => `${date} న కార్యక్రమాలు`,
            upcomingEvents: 'రాబోయే కార్యక్రమాలు',
            noEventsDate: 'ఈ తేదీకి కార్యక్రమాలు లేవు.',
            selectDate: 'తేదీని ఎంచుకోండి లేదా క్రింది జాబితాను చూడండి.',
            allEvents: 'అన్ని కార్యక్రమాలు',
            noEventsYet: 'ఇంకా కార్యక్రమాలు జోడించబడలేదు. "కార్యక్రమాన్ని జోడించండి" పై క్లిక్ చేసి ప్రారంభించండి!',
            viewDetails: 'వివరాలను చూడండి',
            editEvent: 'కార్యక్రమాన్ని సవరించండి',
            deleteEvent: 'కార్యక్రమాన్ని తొలగించండి',
            confirmDelete: 'మీరు ఈ కార్యక్రమాన్ని తొలగించాలనుకుంటున్నారా?',
            dateRange: (startDate, endDate) => `${startDate} - ${endDate}`,
            failedToFetch: 'కార్యక్రమాలను పొందడంలో విఫలమైంది',
            failedToDelete: 'కార్యక్రమాన్ని తొలగించడంలో విఫలమైంది',
            eventTypeLabel: (type) => `(${type})`,
        }
    };

    const t = (key, ...args) => {
        const value = content[isEnglish ? 'en' : 'te'][key];
        if (typeof value === 'function') {
            return value(...args);
        }
        return value;
    };

    useEffect(() => {
        const fetchEvent = async () => {
            const token = JSON.parse(localStorage.getItem('authToken'));
            try {
                const respronse = await axios.get(`${API_BASE_URL}/api/events/`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAllEvents(respronse.data);
            } catch (e) {
                console.log('faild to fetch events', e);
            }
        };
        fetchEvent();
    }, []);

    const [showAddEditModal, setShowAddEditModal] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedEventDetails, setSelectedEventDetails] = useState(null);

    const monthlyEvents = allEvents.filter(event => {
        const eventStartDate = new Date(event.startDate);
        const eventEndDate = new Date(event.endDate);
        const calendarMonth = currentMonth.getMonth();
        const calendarYear = currentMonth.getFullYear();

        return (
            (eventStartDate.getMonth() === calendarMonth && eventStartDate.getFullYear() === calendarYear) ||
            (eventEndDate.getMonth() === calendarMonth && eventEndDate.getFullYear() === calendarYear) ||
            (eventStartDate < new Date(calendarYear, calendarMonth, 1) && eventEndDate > new Date(calendarYear, calendarMonth + 1, 0))
        );
    });

    const handleSaveEvent = async (newEvent) => {
        try {
            console.log(newEvent.id);
            if (editingEvent) {
                // The actual PUT request logic is handled inside AddEvent component
                // This function primarily updates the local state after a successful save/update from AddEvent
            } else {
                console.log('edit function is ok');
            }
            setEditingEvent(null);
            setShowAddEditModal(false);
            // Re-fetch events to ensure the list is up-to-date after save/update
            const token = JSON.parse(localStorage.getItem('authToken'));
            const response = await axios.get(`${API_BASE_URL}/api/events/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAllEvents(response.data);
        } catch (error) {
            console.error('Error saving event:', error);
            // Handle error (e.g., show an error message to the user)
        }
    };

    const handleDeleteEvent = async (id) => {
        if (window.confirm(t('confirmDelete'))) {
            try {
                const token = JSON.parse(localStorage.getItem('authToken'));
                await axios.delete(`${API_BASE_URL}/api/events/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAllEvents(prevEvents => prevEvents.filter(evt => evt._id !== id));
                setSelectedEventDetails(null);
                setShowDetailsModal(false);
            } catch (e) {
                console.log('failed to delete event', e);
            }
        }
    };

    const openAddEventModal = () => {
        setEditingEvent(null);
        setShowAddEditModal(true);
    };

    const openEditEventModal = (event) => {
        console.log('edit is triggered', event);
        setEditingEvent(event);
        setShowDetailsModal(false);
        setShowAddEditModal(true);
    };

    useEffect(() => {
        if (selectedDate && selectedDate.events && selectedDate.events.length > 0) {
            setSelectedEventDetails(selectedDate.events[0]);
            setShowDetailsModal(true);
        }
    }, [selectedDate]);

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const locale = isEnglish ? 'en-IN' : 'te-IN';
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(locale, options);
    };

    return (
        <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                    <CalendarIcon size={32} className="text-indigo-600" />
                    {t('moduleTitle')}
                </h1>
                <button
                    onClick={openAddEventModal}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <PlusCircle size={20} className="mr-2" /> {t('addEvent')}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Calendar
                        currentMonth={currentMonth}
                        setCurrentMonth={setCurrentMonth}
                        selectedDate={selectedDate}
                        setSelectedDate={setSelectedDate}
                        events={monthlyEvents}
                        monthlyAttendanceData={null}
                    />
                </div>

                <div className="lg:col-span-1 bg-white rounded-lg shadow border border-gray-200 p-4">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                        {selectedDate && selectedDate.date ? t('eventsOn', selectedDate.date.toLocaleDateString()) : t('upcomingEvents')}
                    </h2>

                    {selectedDate && selectedDate.events && selectedDate.events.length > 0 ? (
                        <div className="space-y-3">
                            {selectedDate.events.map(event => (
                                <div key={event._id} className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex justify-between items-center">
                                    <div>
                                        <p className="font-medium text-blue-800">{event.title}</p>
                                        <p className="text-xs text-blue-600">
                                            {formatDate(event.startDate)}
                                            {event.startDate !== event.endDate && ` - ${formatDate(event.endDate)}`}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => { setSelectedEventDetails(event); setShowDetailsModal(true); }}
                                            className="p-1 rounded-full text-blue-600 hover:bg-blue-200"
                                            title={t('viewDetails')}
                                        >
                                            <Info size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : selectedDate && selectedDate.date ? (
                        <div className="text-center text-gray-500 py-4">
                            <CalendarIcon className="mx-auto mb-2 text-gray-400" size={24} />
                            <p>{t('noEventsDate')}</p>
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 py-4">
                            <CalendarIcon className="mx-auto mb-2 text-gray-400" size={24} />
                            <p>{t('selectDate')}</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-lg shadow border border-gray-200 p-6 mt-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">{t('allEvents')}</h2>
                {allEvents.length > 0 ? (
                    <ul className="divide-y divide-gray-200">
                        {allEvents.sort((a, b) => new Date(a.startDate) - new Date(b.startDate)).map(event => (
                            <li key={event._id} className="py-3 flex justify-between items-center">
                                <div>
                                    <p className="font-medium text-gray-900">{event.title}</p>
                                    <p className="text-sm text-gray-600">
                                        {formatDate(event.startDate)}
                                        {event.startDate !== event.endDate && t('dateRange', formatDate(event.startDate), formatDate(event.endDate))}
                                        {event.eventType && event.eventType.length > 0 && (
                                            <span className="ml-2 text-gray-500">({event.eventType.join(', ')})</span>
                                        )}
                                    </p>
                                </div>
                                <div className="flex gap-2 items-center">
                                    <button
                                        onClick={() => { setSelectedEventDetails(event); setShowDetailsModal(true); }}
                                        className="p-1 rounded-full text-blue-600 hover:bg-blue-100"
                                        title={t('viewDetails')}
                                    >
                                        <Info size={18} />
                                    </button>
                                    <button
                                        onClick={() => openEditEventModal(event)}
                                        className="p-1 rounded-full text-blue-600 hover:bg-blue-100"
                                        title={t('editEvent')}
                                    >
                                        <Edit size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteEvent(event._id)}
                                        className="p-1 rounded-full text-red-600 hover:bg-red-100"
                                        title={t('deleteEvent')}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="text-center text-gray-500 py-4">
                        <p>{t('noEventsYet')}</p>
                    </div>
                )}
            </div>

            <AddEvent
                show={showAddEditModal}
                onClose={() => setShowAddEditModal(false)}
                onSave={handleSaveEvent}
                eventToEdit={editingEvent}
                t={t}
            />

            <EventDetails
                show={showDetailsModal}
                onClose={() => setShowDetailsModal(false)}
                event={selectedEventDetails}
                onEdit={openEditEventModal}
                onDelete={handleDeleteEvent}
                editable={true}
                t={t}
            />
        </div>
    );
};

export default EventModule;