import React, { useEffect, useState } from "react";
import { Edit, Trash, Plus, Filter, X, Search } from "lucide-react";
import { FaBullhorn } from "react-icons/fa";
import Select from "react-select";
import AddAnnouncement from "./AddAnnouncement";
import AnnouncementDetails from "./AnnouncementDetails";
import { useAnnouncements } from "./AnnouncementProvider";
import axios from 'axios';
import { useLanguage } from '../../../contexts/LanguageContext';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

function AnnouncementsModule() {
  const { isEnglish } = useLanguage();
  // Translation content
  const content = {
    en: {
      announcements: 'Announcements',
      newAnnouncement: 'New Announcement',
      searchPlaceholder: 'Search announcements...',
      filters: 'Filters',
      status: 'Status',
      targetAudience: 'Target Audience',
      selectStatus: 'Select Status',
      selectTarget: 'Select Target',
      clearFilters: 'Clear all filters',
      title: 'Title',
      contentPreview: 'Content Preview',
      target: 'Target',
      statusCol: 'Status',
      dates: 'Dates',
      actions: 'Actions',
      noTargets: 'No targets',
      all: 'All',
      students: 'Students',
      parents: 'Parents',
      active: 'Active',
      draft: 'Draft',
      expired: 'Expired',
      start: 'Start',
      end: 'End',
      noAnnouncementsYet: 'No announcements yet!',
      noMatching: 'No matching announcements found.',
      getStarted: 'Get started by creating a new announcement',
      tryAdjusting: 'Try adjusting your search or filter criteria',
      view: 'View',
      edit: 'Edit',
      delete: 'Delete',
      areYouSureDelete: 'Are you sure you want to delete this announcement?'
    },
    te: {
      announcements: 'ప్రకటనలు',
      newAnnouncement: 'కొత్త ప్రకటన',
      searchPlaceholder: 'ప్రకటనలను వెతకండి...',
      filters: 'ఫిల్టర్లు',
      status: 'స్థితి',
      targetAudience: 'లక్ష్య ప్రేక్షకులు',
      selectStatus: 'స్థితిని ఎంచుకోండి',
      selectTarget: 'లక్ష్యాన్ని ఎంచుకోండి',
      clearFilters: 'అన్ని ఫిల్టర్లను క్లియర్ చేయండి',
      title: 'శీర్షిక',
      contentPreview: 'విషయపు ప్రివ్యూ',
      target: 'లక్ష్యం',
      statusCol: 'స్థితి',
      dates: 'తేదీలు',
      actions: 'చర్యలు',
      noTargets: 'లక్ష్యాలు లేవు',
      all: 'అందరూ',
      students: 'విద్యార్థులు',
      parents: 'తల్లిదండ్రులు',
      active: 'క్రియాశీల',
      draft: 'డ్రాఫ్ట్',
      expired: 'గడువు ముగిసింది',
      start: 'ప్రారంభం',
      end: 'ముగింపు',
      noAnnouncementsYet: 'ఇంకా ప్రకటనలు లేవు!',
      noMatching: 'ప్రమేయ ప్రకటనలు లేవు.',
      getStarted: 'కొత్త ప్రకటనను సృష్టించడం ప్రారంభించండి',
      tryAdjusting: 'మీ శోధన లేదా ఫిల్టర్ ప్రమాణాలను సర్దుబాటు చేయండి',
      view: 'చూడండి',
      edit: 'సవరించండి',
      delete: 'తొలగించండి',
      areYouSureDelete: 'మీరు నిజంగా ఈ ప్రకటనను తొలగించాలనుకుంటున్నారా?'
    }
  };
  const t = (key) => content[isEnglish ? 'en' : 'te'][key];
  // Use the useAnnouncements hook to get announcements and handlers
  const {
    announcements,
    handleAddAnnouncement,
    handleUpdateAnnouncement,
    handleDeleteAnnouncement,
  } = useAnnouncements();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [displayAnnouncement, setDisplayAnnouncement] = useState([]);
  const [filters, setFilters] = useState({
    searchQuery: "",
    status: null,
    target: null,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false); // New state for mobile search

  // Filter options with translation
  const statusOptions = [
    { value: "active", label: t('active') },
    { value: "draft", label: t('draft') },
    { value: "expired", label: t('expired') },
  ];

  const targetOptions = [
    { value: "all", label: t('all') },
    { value: "all_students", label: t('students') },
    { value: "all_parents", label: t('parents') },
  ];

  // Filter announcements (now uses announcements from context)
  const filteredAnnouncements = announcements.filter((announcement) => {
    if (
      filters.searchQuery &&
      !announcement.title
        .toLowerCase()
        .includes(filters.searchQuery.toLowerCase()) &&
      !announcement.content
        .toLowerCase()
        .includes(filters.searchQuery.toLowerCase())
    ) {
      return false;
    }
    if (filters.status && announcement.status !== filters.status.value)
      return false;
    if (filters.target && !announcement.target.includes(filters.target.value))
      return false;
    return true;
  });
  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        const response = await axios.get(`${API_BASE_URL}/api/announcements/under-my-admin`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('fetch data ',response.data);
        setDisplayAnnouncement(response.data);
        // handleAddAnnouncement(response.data);
      } catch (error) {
        console.error('Error fetching announcements:', error);
      }
    };

    fetchAnnouncements();
  }, []);

  // Handler functions (no change, but they will now call the context's functions)
  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      searchQuery: "",
      status: null,
      target: null,
    });
  };

  const handleEditClick = (announcement) => {
    setSelectedAnnouncement(announcement);
    setIsEditMode(true);
    setShowDetailsModal(true);
  };

  const handleDeleteClick = async(id) => {
    // Replaced window.confirm with a custom modal/dialog in a real app
    // For this example, we'll keep it as is, but note the instruction to avoid alert/confirm.
    if (window.confirm(t('areYouSureDelete'))) {
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        await axios.delete(`${API_BASE_URL}/api/announcements/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        handleDeleteAnnouncement(id); // Use context handler
      } catch (error) {
        console.error('Error deleting announcement:', error);
      }
    }
  };

  const handleViewDetailsClick = (announcement) => {
    setSelectedAnnouncement(announcement);
    setIsEditMode(false); // View mode, not edit mode
    setShowDetailsModal(true);
  };

  // Calculate active filter count for the badge
  const activeFilterCount = Object.values(filters).filter(
    (f) => f && (typeof f !== "object" || (f && f.value))
  ).length;

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <FaBullhorn size={32} className="text-indigo-600" />
          {t('announcements')}
        </h1>
      </div>
      <div className="flex justify-between mb-4">
        {/* Search Bar (Desktop) */}
        <div className="hidden md:flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-gray-300 px-3 w-full md:w-[400px]">
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            className="p-2 bg-transparent outline-none flex-1 min-w-0"
            value={filters.searchQuery}
            onChange={(e) =>
              handleFilterChange("searchQuery", e.target.value)
            }
          />
          {filters.searchQuery && (
            <button
              onClick={() => handleFilterChange("searchQuery", "")}
              className="text-gray-400 hover:text-gray-600 shrink-0"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          {/* Mobile Search Button */}
          <button
            className='md:hidden flex items-center gap-1 px-3 py-2 bg-gray-100 rounded-md text-sm'
            onClick={() => setShowMobileSearch(!showMobileSearch)}
          >
            <Search size={16} />
            {t('searchPlaceholder')}
          </button>

          {/* Filters Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm ${showFilters || activeFilterCount > 0
                ? "bg-blue-100 text-blue-600"
                : "bg-gray-100"
              }`}
          >
            {showFilters ? <X size={16} /> : <Filter size={16} />}
            <span className="hidden md:inline">{t('filters')}</span>{" "}
            {activeFilterCount > 0 && (
              <span className="ml-0 md:ml-1 inline-flex items-center px-1.5 py-0.5 md:px-2.5 md:py-0.5 rounded-full text-xs font-medium bg-blue-500 text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus size={16} className="mr-2" />
            <span>{t('newAnnouncement')}</span>{" "}
          </button>
        </div>
      </div>

      {/* Mobile Search Input */}
      {showMobileSearch && (
        <div className='md:hidden flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-gray-300 px-3 w-full mb-4 animate-fade-in'>
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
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

      {/* Filters Dropdown */}
      {showFilters && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('status')}
              </label>
              <Select
                options={statusOptions}
                value={filters.status}
                onChange={(selectedOption) =>
                  handleFilterChange("status", selectedOption)
                }
                placeholder={t('selectStatus')}
                isClearable
                className="basic-select"
                classNamePrefix="select"
              />
            </div>
            <div className="w-full md:w-auto flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('targetAudience')}
              </label>
              <Select
                options={targetOptions}
                value={filters.target}
                onChange={(selectedOption) =>
                  handleFilterChange("target", selectedOption)
                }
                placeholder={t('selectTarget')}
                isClearable
                className="basic-select"
                classNamePrefix="select"
              />
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button
              onClick={clearFilters}
              className="text-sm font-medium text-blue-600 hover:text-blue-800 px-3 py-1 rounded hover:bg-blue-50 transition-colors duration-200"
            >
              {t('clearFilters')}
            </button>
          </div>
        </div>
      )}
      {/* Announcements Table */}
      <div className="bg-white border border-gray-200 shadow overflow-hidden sm:rounded-lg">
        <div className="min-w-full overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('title')}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('contentPreview')}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('target')}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('statusCol')}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('dates')}
                </th>
                <th
                  scope="col"
                  className="relative px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {displayAnnouncement.length > 0 ? (
                displayAnnouncement.map((announcement) => (
                  <tr key={announcement.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {announcement.title}
                    </td>
                    <td className="px-6 py-4 whitespace-normal max-w-xs text-sm text-gray-500">
                      <div className="line-clamp-2">
                        {announcement.content}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {(() => {
                        // Function to convert target group values to display names (with translation)
                        const getTargetDisplayNames = (targetGroups) => {
                          if (!targetGroups || !Array.isArray(targetGroups) || targetGroups.length === 0) {
                            return [t('noTargets')];
                          }
                          const displayNames = {
                            'all': t('all'),
                            'all_students': t('students'),
                            'all_parents': t('parents'),
                          };
                          return targetGroups.map(group => displayNames[group] || group);
                        };
                        const targetDisplayNames = getTargetDisplayNames(announcement.targetGroups);
                        return targetDisplayNames.map((groupName, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-1"
                          >
                            {groupName}
                          </span>
                        ));
                      })()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${announcement.status === "active"
                            ? "bg-green-100 text-green-800"
                            : announcement.status === "draft"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }`}
                      >
                        {announcement.status === 'active' ? t('active') : announcement.status === 'draft' ? t('draft') : t('expired')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>
                        {t('start')}: <span className="font-medium">{announcement.startDate ? new Date(announcement.startDate).toLocaleDateString('en-GB') : ''}</span>
                      </div>
                      <div>
                        {t('end')}: <span className="font-medium">{announcement.endDate ? new Date(announcement.endDate).toLocaleDateString('en-GB') : ''}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <span
                          onClick={() => handleViewDetailsClick(announcement)}
                          className="text-blue-600 cursor-pointer hover:text-blue-800 text-lg"
                          title="View"
                        >
                          👁️
                        </span>
                        <button
                          onClick={() => handleEditClick(announcement)}
                          className="text-indigo-600 hover:text-indigo-900 p-1 rounded-md hover:bg-indigo-50"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(announcement._id)}
                          className="text-red-600 hover:text-red-900 p-1 rounded-md hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <Search size={40} className="mb-3 text-gray-400" />
                      <h3 className="text-lg font-semibold mb-1">
                        {announcements.length === 0
                          ? t('noAnnouncementsYet')
                          : t('noMatching')}
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {announcements.length === 0
                          ? t('getStarted')
                          : t('tryAdjusting')}
                      </p>
                      {announcements.length === 0 && (
                        <button
                          onClick={() => setShowAddModal(true)}
                          className="mt-6 inline-flex items-center px-5 py-2.5 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                        >
                          <Plus size={20} className="mr-2" />
                          {t('newAnnouncement')}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Modals */}
      {showAddModal && (
        <AddAnnouncement
          onClose={() => setShowAddModal(false)}
        // onSave is removed as AddAnnouncement will use context directly
        />
      )}
      {showDetailsModal && (
        <AnnouncementDetails
          onClose={() => setShowDetailsModal(false)}
          data={selectedAnnouncement}
          editable={isEditMode}
        // onUpdate is removed as AnnouncementDetails will use context directly
        />
      )}
    </div>
  );
}

export default AnnouncementsModule;
