import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Filter, X, Search, CalendarIcon } from 'lucide-react';
import Select from 'react-select';
import axios from 'axios';
import EventDetails from './EventDetails';
import { useLanguage } from '../../../contexts/LanguageContext';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

// **Language Content Object**
const content = {
  en: {
    eventsList: 'Events List',
    searchPlaceholder: 'Search events...',
    searchButton: 'Search',
    filtersButton: 'Filters',
    clearFilters: 'Clear all filters',
    status: 'Status',
    selectStatus: 'Select Status',
    eventType: 'Event Type',
    selectType: 'Select Type',
    title: 'Title',
    descriptionPreview: 'Description Preview',
    type: 'Type',
    statusHeader: 'Status',
    dates: 'Dates',
    actions: 'Actions',
    start: 'Start:',
    end: 'End:',
    noEventsAvailable: 'No events available',
    noMatchingEvents: 'No matching events found.',
    noEventsDisplay: 'There are currently no events to display',
    adjustFilters: 'Try adjusting your search or filter criteria',
    upcoming: 'Upcoming',
    ongoing: 'Ongoing',
    completed: 'Completed',
    cancelled: 'Cancelled',
    academic: 'Academic',
    sport: 'Sport',
    cultural: 'Cultural',
    meeting: 'Meeting',
    other: 'Other',
    viewDetails: 'View Details',
  },
  te: {
    eventsList: 'ఈవెంట్‌ల జాబితా',
    searchPlaceholder: 'ఈవెంట్‌లను శోధించండి...',
    searchButton: 'శోధించండి',
    filtersButton: 'వడపోతలు',
    clearFilters: 'అన్ని వడపోతలను తొలగించు',
    status: 'స్థితి',
    selectStatus: 'స్థితిని ఎంచుకోండి',
    eventType: 'ఈవెంట్ రకం',
    selectType: 'రకాన్ని ఎంచుకోండి',
    title: 'శీర్షిక',
    descriptionPreview: 'వివరణ ప్రివ్యూ',
    type: 'రకం',
    statusHeader: 'స్థితి',
    dates: 'తేదీలు',
    actions: 'చర్యలు',
    start: 'ప్రారంభం:',
    end: 'ముగింపు:',
    noEventsAvailable: 'ఈవెంట్‌లు అందుబాటులో లేవు',
    noMatchingEvents: 'సరిపోలే ఈవెంట్‌లు కనుగొనబడలేదు.',
    noEventsDisplay: 'ప్రస్తుతం ప్రదర్శించడానికి ఈవెంట్‌లు లేవు',
    adjustFilters: 'మీ శోధన లేదా వడపోత ప్రమాణాలను సర్దుబాటు చేయడానికి ప్రయత్నించండి',
    upcoming: 'రాబోయేవి',
    ongoing: 'కొనసాగుతున్నవి',
    completed: 'పూర్తయినవి',
    cancelled: 'రద్దు చేయబడినవి',
    academic: 'విద్యా సంబంధిత',
    sport: 'క్రీడలు',
    cultural: 'సాంస్కృతిక',
    meeting: 'సమావేశం',
    other: 'ఇతర',
    viewDetails: 'వివరాలను వీక్షించండి',
  },
};

// Helper function to format date to DD-MM-YYYY
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const [year, month, day] = dateString.split('-');
  return `${day}-${month}-${year}`;
};

// Helper function to determine event status based on current date
const getEventStatus = (startDateStr, endDateStr) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize today's date to start of day

  const startDate = new Date(startDateStr);
  startDate.setHours(0, 0, 0, 0);

  // If endDateStr is not provided, assume it's a single-day event ending on startDate
  let endDate = startDate;
  if (endDateStr) {
    endDate = new Date(endDateStr);
    endDate.setHours(0, 0, 0, 0);
  }

  if (today > endDate) {
    return 'completed';
  } else if (today >= startDate && today <= endDate) {
    return 'ongoing';
  } else if (today < startDate) {
    return 'upcoming';
  }
  return 'unknown'; // Fallback for any unhandled date cases
};

function EventsModule() {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => (isEnglish ? content.en : content.te), [isEnglish]);

  const [events, setEvents] = useState([]);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [filters, setFilters] = useState({
    searchQuery: '',
    status: null,
    eventType: null,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  // Fetch events from backend API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        const response = await axios.get(`${API_BASE_URL}/api/events/under-my-student`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const eventsWithStatus = (response.data || []).map(event => ({
          ...event,
          status: event.status === 'cancelled' ? 'cancelled' : getEventStatus(event.startDate, event.endDate),
          eventType: Array.isArray(event.eventType) ? event.eventType : (event.eventType ? [event.eventType] : []),
          targetAudience: Array.isArray(event.targetAudience) ? event.targetAudience.join(', ') : (event.targetAudience || ''),
        }));
        setEvents(eventsWithStatus);
      } catch (error) {
        setEvents([]);
      }
    };
    fetchEvents();
  }, []);

  // Translated options for Select components
  const statusOptions = useMemo(() => [
    { value: 'upcoming', label: currentContent.upcoming },
    { value: 'ongoing', label: currentContent.ongoing },
    { value: 'completed', label: currentContent.completed },
    { value: 'cancelled', label: currentContent.cancelled },
  ], [currentContent]);

  const eventTypeOptions = useMemo(() => [
    { value: 'Academic', label: currentContent.academic },
    { value: 'Sport', label: currentContent.sport },
    { value: 'Cultural', label: currentContent.cultural },
    { value: 'Meeting', label: currentContent.meeting },
    { value: 'Other', label: currentContent.other },
  ], [currentContent]);

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const matchesSearch = (
        event.title?.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        event.description?.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        event.eventName?.toLowerCase().includes(filters.searchQuery.toLowerCase())
      );

      const matchesStatus = filters.status ? event.status === filters.status.value : true;
      const matchesType = filters.eventType ? event.eventType.includes(filters.eventType.value) : true;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [events, filters]);

  const handleFilterChange = useCallback((name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      searchQuery: '',
      status: null,
      eventType: null,
    });
  }, []);

  const handleViewDetailsClick = useCallback((event) => {
    setSelectedEvent(event);
    setShowDetailsModal(true);
  }, []);

  const activeFilterCount = useMemo(() => {
    return [
      filters.searchQuery,
      filters.status,
      filters.eventType
    ].filter(f => f && (typeof f !== 'object' || (f && f.value))).length;
  }, [filters]);

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
        <CalendarIcon size={32} className="text-indigo-600" />
        {currentContent.eventsList}
      </h1>
      {/* Header with Search and Filter Buttons */}
      <div className='flex justify-between mb-4'>
        {/* Desktop Search Bar */}
        <div className='hidden md:flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-gray-300 px-3 w-full md:w-[400px]'>
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder={currentContent.searchPlaceholder}
            className="p-2 bg-transparent outline-none flex-1 min-w-0"
            value={filters.searchQuery}
            onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
          />
          {filters.searchQuery && (
            <button
              onClick={() => handleFilterChange('searchQuery', '')}
              className="text-gray-400 hover:text-gray-600 shrink-0"
              aria-label={currentContent.clearFilters}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className='flex gap-2'>
          {/* Mobile Search Button */}
          <button
            className='md:hidden flex items-center gap-1 px-3 py-2 bg-gray-100 rounded-md text-sm'
            onClick={() => setShowMobileSearch(!showMobileSearch)}
          >
            <Search size={16} />
            {currentContent.searchButton}
          </button>

          {/* Filters Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm ${
              showFilters || activeFilterCount > 0
                ? 'bg-blue-100 text-blue-600'
                : 'bg-gray-100'
            }`}
          >
            {showFilters ? <X size={16} /> : <Filter size={16} />}
            <span className="hidden md:inline">{currentContent.filtersButton}</span>
            {activeFilterCount > 0 && (
              <span className="ml-0 md:ml-1 inline-flex items-center px-1.5 py-0.5 md:px-2.5 md:py-0.5 rounded-full text-xs font-medium bg-blue-500 text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Search Input */}
      {showMobileSearch && (
        <div className='md:hidden flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-gray-300 px-3 w-full mb-4 animate-fade-in'>
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder={currentContent.searchPlaceholder}
            className="p-2 bg-transparent outline-none flex-1 min-w-0"
            value={filters.searchQuery}
            onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
          />
          {filters.searchQuery && (
            <button
              onClick={() => handleFilterChange('searchQuery', '')}
              className="text-gray-400 hover:text-gray-600 shrink-0"
              aria-label={currentContent.clearFilters}
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {/* Filters Dropdown Section */}
      {showFilters && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 animate-fade-in">
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label htmlFor="status-select" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.status}</label>
              <Select
                id="status-select"
                options={statusOptions}
                value={filters.status}
                onChange={(selectedOption) => handleFilterChange('status', selectedOption)}
                placeholder={currentContent.selectStatus}
                isClearable
                className="basic-select"
                classNamePrefix="select"
              />
            </div>
            <div>
              <label htmlFor="event-type-select" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.eventType}</label>
              <Select
                id="event-type-select"
                options={eventTypeOptions}
                value={filters.eventType}
                onChange={(selectedOption) => handleFilterChange('eventType', selectedOption)}
                placeholder={currentContent.selectType}
                isClearable
                className="basic-select"
                classNamePrefix="select"
              />
            </div>
          </div>
          <div className='flex justify-end mt-4'>
            <button
              onClick={clearFilters}
              className='text-sm font-medium text-blue-600 hover:text-blue-800 px-3 py-1 rounded hover:bg-blue-50 transition-colors duration-200'
            >
              {currentContent.clearFilters}
            </button>
          </div>
        </div>
      )}

      {/* Events Table Display */}
      <div className="bg-white border border-gray-200 shadow overflow-hidden sm:rounded-lg">
        <div className="min-w-full overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {currentContent.title}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {currentContent.descriptionPreview}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {currentContent.type}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {currentContent.statusHeader}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {currentContent.dates}
                </th>
                <th scope="col" className="relative px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {currentContent.actions}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEvents.length > 0 ? (
                filteredEvents.map((event) => (
                  <tr key={event._id || event.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {event.title}
                    </td>
                    <td className="px-6 py-4 whitespace-normal max-w-xs text-sm text-gray-500">
                      <div className='line-clamp-2'>{event.description}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {event.eventType.map((t, index) => (
                        <span key={`${event._id || event.id}-${t}-${index}`} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-1">
                          {currentContent[t.toLowerCase()] || t} {/* Translate event types */}
                        </span>
                      ))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          event.status === 'upcoming' ? 'bg-green-100 text-green-800' :
                          event.status === 'ongoing' ? 'bg-blue-100 text-blue-800' :
                          event.status === 'completed' ? 'bg-purple-100 text-purple-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                        {currentContent[event.status]} {/* Translate status */}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {event.endDate && (event.startDate !== event.endDate) ? (
                        <>
                          <div>{currentContent.start} <span className='font-medium'>{formatDate(event.startDate?.slice(0, 10))}</span></div>
                          <div>{currentContent.end} <span className='font-medium'>{formatDate(event.endDate?.slice(0, 10))}</span></div>
                        </>
                      ) : (
                        <span className='font-medium'>{formatDate(event.startDate?.slice(0, 10))}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <span
                          onClick={() => handleViewDetailsClick(event)}
                          className="text-blue-600 cursor-pointer hover:text-blue-800 text-lg"
                          title={currentContent.viewDetails}
                          role="button"
                          tabIndex="0"
                          onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                  handleViewDetailsClick(event);
                              }
                          }}
                        >
                          👁️
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <Search size={40} className='mb-3 text-gray-400' />
                      <h3 className='text-lg font-semibold mb-1'>
                        {events.length === 0 ? currentContent.noEventsAvailable : currentContent.noMatchingEvents}
                      </h3>
                      <p className='mt-1 text-sm text-gray-600'>
                        {events.length === 0 ? currentContent.noEventsDisplay : currentContent.adjustFilters}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Event Details Modal */}
      {showDetailsModal && (
        <EventDetails
          onClose={() => setShowDetailsModal(false)}
          eventData={selectedEvent}
        />
      )}
    </div>
  );
}

export default EventsModule;