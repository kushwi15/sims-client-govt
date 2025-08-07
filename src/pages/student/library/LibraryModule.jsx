import React, { useState, useMemo, useCallback, useEffect } from 'react';
import axios from 'axios';
import ResourceCard from './ResourceCard';
import { FaBookOpen } from 'react-icons/fa';
import { X, Filter, Search } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const API_BASE_URL = `${API_URL}/api/resources`;

const getAuthHeaders = () => {
  const token = JSON.parse(localStorage.getItem('authToken'));
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const content = {
  en: {
    digitalLibrary: 'Digital Library',
    searchPlaceholder: 'Search by Title, Topic, Subject, Class...',
    searchButton: 'Search',
    filtersButton: 'Filters',
    filterBySubject: 'Filter by Subject',
    filterByClass: 'Filter by Class',
    filterByType: 'Filter by Type',
    clearFilters: 'Clear all filters',
    all: 'All',
    allClasses: 'All Classes',
    loadingResources: 'Loading Resources...',
    pleaseWait: 'Please wait while we fetch the resources.',
    error: 'Error: ',
    failedToLoad: 'Failed to load resources. Please try again later.',
    noResources: 'No Resources Found!',
    adjustFilters: 'Try adjusting your search or filters.',
    pdf: 'PDF',
    image: 'Image',
    video: 'Video',
    link: 'Link',
  },
  te: {
    digitalLibrary: 'డిజిటల్ లైబ్రరీ',
    searchPlaceholder: 'శీర్షిక, అంశం, సబ్జెక్ట్, తరగతి ద్వారా వెతకండి...',
    searchButton: 'వెతకండి',
    filtersButton: 'వడపోతలు',
    filterBySubject: 'సబ్జెక్ట్ ద్వారా వడపోత',
    filterByClass: 'తరగతి ద్వారా వడపోత',
    filterByType: 'రకం ద్వారా వడపోత',
    clearFilters: 'అన్ని వడపోతలను తొలగించు',
    all: 'అన్ని',
    allClasses: 'అన్ని తరగతులు',
    loadingResources: 'వనరులు లోడ్ అవుతున్నాయి...',
    pleaseWait: 'మేము వనరులను పొందే వరకు దయచేసి వేచి ఉండండి.',
    error: 'లోపం: ',
    failedToLoad: 'వనరులు లోడ్ చేయడంలో విఫలమైంది. దయచేసి తర్వాత మళ్ళీ ప్రయత్నించండి.',
    noResources: 'వనరులు కనుగొనబడలేదు!',
    adjustFilters: 'మీ శోధన లేదా వడపోతలను సర్దుబాటు చేయడానికి ప్రయత్నించండి.',
    pdf: 'పిడిఎఫ్',
    image: 'చిత్రం',
    video: 'వీడియో',
    link: 'లింక్',
  },
};

const LibraryModule = () => {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => (isEnglish ? content.en : content.te), [isEnglish]);

  const [allResources, setAllResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Use stable, language-independent keys for filter state
  const [filters, setFilters] = useState({
    searchQuery: '',
    subject: 'All', // Stable key
    class: 'All Classes', // Stable key
    type: 'All', // Stable key
  });

  const [showFilters, setShowFilters] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${API_BASE_URL}/under-my-student`, { headers: getAuthHeaders() });
      setAllResources(res.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || currentContent.failedToLoad);
    }
    setLoading(false);
  }, [currentContent.failedToLoad]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  // Options for dropdowns, using stable keys and translated labels
  const classOptions = useMemo(() => ([
    { key: 'All Classes', label: currentContent.allClasses },
    ...Array.from({ length: 10 }, (_, i) => ({ key: `Class ${i + 1}`, label: `Class ${i + 1}` })),
  ]), [currentContent.allClasses]);

  const subjectOptions = useMemo(() => {
    const subjects = new Set(allResources.map(res => res.subject));
    return [{ key: 'All', label: currentContent.all }, ...Array.from(subjects).sort().map(s => ({ key: s, label: s }))];
  }, [allResources, currentContent.all]);

  const resourceTypes = useMemo(() => ([
    { key: 'All', label: currentContent.all },
    { key: 'pdf', label: currentContent.pdf },
    { key: 'image', label: currentContent.image },
    { key: 'video', label: currentContent.video },
    { key: 'link', label: currentContent.link },
  ]), [currentContent]);

  const handleFilterChange = useCallback((filterName, value) => {
    setFilters(prevFilters => ({
      ...prevFilters,
      [filterName]: value
    }));
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.subject && filters.subject !== 'All') count++;
    if (filters.class && filters.class !== 'All Classes') count++;
    if (filters.type && filters.type !== 'All') count++;
    return count;
  }, [filters]);

  const filteredResources = useMemo(() => {
    let tempResources = [...allResources];

    if (filters.searchQuery) {
      const lowerCaseSearchTerm = filters.searchQuery.toLowerCase();
      tempResources = tempResources.filter(res =>
        res.title.toLowerCase().includes(lowerCaseSearchTerm) ||
        res.topic.toLowerCase().includes(lowerCaseSearchTerm) ||
        res.subject.toLowerCase().includes(lowerCaseSearchTerm) ||
        res.description.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    if (filters.subject !== 'All') {
      tempResources = tempResources.filter(res => res.subject === filters.subject);
    }

    if (filters.class !== 'All Classes') {
      tempResources = tempResources.filter(res => res.classes.includes(filters.class));
    }

    if (filters.type !== 'All') {
      tempResources = tempResources.filter(res => res.type === filters.type);
    }

    return tempResources;
  }, [allResources, filters]);

  const clearFilters = useCallback(() => {
    setFilters({
      searchQuery: '',
      subject: 'All',
      class: 'All Classes',
      type: 'All',
    });
  }, []);

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <FaBookOpen className="text-blue-600 text-3xl mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">{currentContent.digitalLibrary}</h1>
        </div>
      </div>
      <div className='flex justify-between mb-4'>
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
            >
              <X size={16} />
            </button>
          )}
        </div>
        <div className='flex gap-2'>
          <button
            className='md:hidden flex items-center gap-1 px-3 py-2 bg-gray-100 rounded-md text-sm'
            onClick={() => setShowMobileSearch(!showMobileSearch)}
          >
            <Search size={16} />
            {currentContent.searchButton}
          </button>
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
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}
      {showFilters && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 animate-fade-in">
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.filterBySubject}</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                value={filters.subject}
                onChange={(e) => handleFilterChange('subject', e.target.value)}
              >
                {subjectOptions.map(option => (
                  <option key={option.key} value={option.key}>{option.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.filterByClass}</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                value={filters.class}
                onChange={(e) => handleFilterChange('class', e.target.value)}
              >
                {classOptions.map(option => (
                  <option key={option.key} value={option.key}>{option.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.filterByType}</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
              >
                {resourceTypes.map(type => (
                  <option key={type.key} value={type.key}>{type.label}</option>
                ))}
              </select>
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
      <div className="min-h-[300px]">
        {loading ? (
          <div className="bg-blue-50 border-l-4 border-blue-400 text-blue-800 p-6 rounded-lg shadow-md text-center">
            <p className="font-bold text-lg mb-2">{currentContent.loadingResources}</p>
            <p>{currentContent.pleaseWait}</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-l-4 border-red-400 text-red-800 p-6 rounded-lg shadow-md text-center">
            <p className="font-bold text-lg mb-2">{currentContent.error}{error}</p>
            <p>{currentContent.failedToLoad}</p>
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="bg-blue-50 border-l-4 border-blue-400 text-blue-800 p-6 rounded-lg shadow-md text-center">
            <p className="font-bold text-lg mb-2">{currentContent.noResources}</p>
            <p>{currentContent.adjustFilters}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredResources.map(resource => (
              <ResourceCard
                key={resource.id}
                resource={resource}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LibraryModule;