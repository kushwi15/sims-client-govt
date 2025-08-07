import React, { useEffect, useState } from "react";
import { Edit, Trash, Plus, Filter, X, Search } from "lucide-react";
import { FaBullhorn } from "react-icons/fa";
import Select from "react-select";
import AddAnnouncement from "./AddAnnouncement";
import AnnouncementDetails from "./AnnouncementDetails";
import { useAnnouncements } from "./AnnouncementProvider";
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext';
import { studentAPI, teacherAPI, parentAPI } from '../../../services/api';
import { useLanguage } from '../../../contexts/LanguageContext';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

function AnnouncementsModule() {
  const { user } = useAuth();
  const { isEnglish } = useLanguage();
  // Use the useAnnouncements hook to get announcements and handlers
  const {
    announcements,
    handleAddAnnouncement, // This is not used here, but kept for consistency if needed later
    handleUpdateAnnouncement, // This is not used here, but kept for consistency if needed later
    handleDeleteAnnouncement,
    setAnnouncements // Assuming you have a setter for announcements in your context
  } = useAnnouncements();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [displayAnnouncement, setDisplayAnnouncement] = useState([]);

  // Ensure displayAnnouncement is always an array
  const safeDisplayAnnouncement = Array.isArray(displayAnnouncement) ? displayAnnouncement : [];
  const [filters, setFilters] = useState({
    searchQuery: "",
    status: null,
    target: null,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false); // New state for mobile search
  const [isLoading, setIsLoading] = useState(true); // Loading state
  const [userCounts, setUserCounts] = useState({
    students: 0,
    teachers: 0,
    parents: 0
  });

  const content = {
    en: {
      title: 'Announcements',
      searchPlaceholder: 'Search announcements...',
      searchBtn: 'Search',
      filtersBtn: 'Filters',
      newAnnouncement: 'New Announcement',
      clearFilters: 'Clear all filters',
      tableHeaderTitle: 'Title',
      tableHeaderContent: 'Content Preview',
      tableHeaderTarget: 'Target',
      tableHeaderStatus: 'Status',
      tableHeaderDates: 'Dates',
      tableHeaderActions: 'Actions',
      loading: 'Loading announcements...',
      noAnnouncements: 'No announcements yet!',
      noMatching: 'No matching announcements found.',
      getStarted: 'Get started by creating a new announcement',
      adjustSearch: 'Try adjusting your search or filter criteria',
      statusActive: 'Active',
      statusDraft: 'Draft',
      statusExpired: 'Expired',
      targetAll: 'All',
      targetStudents: 'Students',
      targetTeachers: 'Teachers',
      targetParents: 'Parents',
      targetStaff: 'Staff',
      noTargets: 'No targets',
      startDate: 'Start',
      endDate: 'End',
      view: 'View',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Are you sure you want to delete this announcement?',
      status: 'Status',
      targetAudience: 'Target Audience'
    },
    te: {
      title: 'ప్రకటనలు',
      searchPlaceholder: 'ప్రకటనల కోసం శోధించండి...',
      searchBtn: 'శోధించండి',
      filtersBtn: 'వడపోతలు',
      newAnnouncement: 'కొత్త ప్రకటన',
      clearFilters: 'అన్ని వడపోతలను క్లియర్ చేయండి',
      tableHeaderTitle: 'శీర్షిక',
      tableHeaderContent: 'విషయ ప్రివ్యూ',
      tableHeaderTarget: 'లక్ష్యం',
      tableHeaderStatus: 'స్థితి',
      tableHeaderDates: 'తేదీలు',
      tableHeaderActions: 'చర్యలు',
      loading: 'ప్రకటనలు లోడ్ అవుతున్నాయి...',
      noAnnouncements: 'ఇంకా ప్రకటనలు లేవు!',
      noMatching: 'సరిపోలే ప్రకటనలు కనుగొనబడలేదు.',
      getStarted: 'కొత్త ప్రకటనను సృష్టించడం ద్వారా ప్రారంభించండి',
      adjustSearch: 'మీ శోధన లేదా వడపోత ప్రమాణాలను సర్దుబాటు చేయడానికి ప్రయత్నించండి',
      statusActive: 'క్రియాశీల',
      statusDraft: 'డ్రాఫ్ట్',
      statusExpired: 'గడువు ముగిసింది',
      targetAll: 'అందరూ',
      targetStudents: 'విద్యార్థులు',
      targetTeachers: 'ఉపాధ్యాయులు',
      targetParents: 'తల్లిదండ్రులు',
      targetStaff: 'సిబ్బంది',
      noTargets: 'లక్ష్యాలు లేవు',
      startDate: 'ప్రారంభం',
      endDate: 'ముగింపు',
      view: 'చూడండి',
      edit: 'సవరించండి',
      delete: 'తొలగించండి',
      confirmDelete: 'మీరు ఈ ప్రకటనను తొలగించడానికి ఖచ్చితంగా ఉన్నారా?',
      status: 'స్థితి',
      targetAudience: 'లక్ష్య ప్రేక్షకులు'
    }
  };

  const t = (key) => content[isEnglish ? 'en' : 'te'][key];

  const statusOptions = [
    { value: "active", label: t('statusActive') },
    { value: "draft", label: t('statusDraft') },
    { value: "expired", label: t('statusExpired') },
  ];

  // Target options with dynamic counts and translated labels
  const targetOptions = [
    { value: "all", label: t('targetAll') },
    { value: "all_students", label: `${t('targetStudents')} (${userCounts.students})` },
    { value: "all_teachers", label: `${t('targetTeachers')} (${userCounts.teachers})` },
    { value: "all_parents", label: `${t('targetParents')} (${userCounts.parents})` },
    { value: "staff", label: t('targetStaff') },
  ];

  // Filter announcements (now uses announcements from context)
  const filteredAnnouncements = (announcements || []).filter((announcement) => {
    // Safety check for announcement object
    if (!announcement || typeof announcement !== 'object') {
      return false;
    }

    if (
      filters.searchQuery &&
      !announcement.title?.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
      !announcement.content?.toLowerCase().includes(filters.searchQuery.toLowerCase())
    ) {
      return false;
    }
    if (filters.status && announcement.status !== filters.status.value)
      return false;
    // Note: Target filtering is disabled because targets are stored as User IDs, not group names
    // The backend converts group names to user IDs when creating announcements
    // if (filters.target && filters.target.value !== 'all') {
    //   // Target filtering logic would need to be implemented differently
    //   return false;
    // }
    return true;
  });

  // Function to fetch user counts
  const fetchUserCounts = async () => {
    try {
      const [studentsResponse, teachersResponse, parentsResponse] = await Promise.all([
        studentAPI.getStudentCount(),
        teacherAPI.getTeacherCount(),
        parentAPI.getParentCount()
      ]);

      setUserCounts({
        students: studentsResponse.data.count || 0,
        teachers: teachersResponse.data.count || 0,
        parents: parentsResponse.data.count || 0
      });
    } catch (error) {
      console.error('Error fetching user counts:', error);
      // Keep default values (0) on error
    }
  };

  useEffect(() => {
    const fetchAnnouncements = async () => {
      setIsLoading(true);
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        const response = await axios.get(`${API_BASE_URL}/api/announcements/`, { // Using API_BASE_URL
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log('fetch data ',response.data);
        // Ensure response.data is an array
        const announcementsData = Array.isArray(response.data) ? response.data : [];

        // Assuming setAnnouncements is available from the context to update the global state
        if (setAnnouncements) {
          setAnnouncements(announcementsData);
        }
        setDisplayAnnouncement(announcementsData); // Also update local display state
      } catch (error) {
        console.error('Error fetching announcements:', error);
        // Set empty arrays on error to prevent undefined issues
        if (setAnnouncements) {
          setAnnouncements([]);
        }
        setDisplayAnnouncement([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnnouncements();
    fetchUserCounts(); // Fetch user counts when component mounts
  }, [setAnnouncements]); // Add setAnnouncements to dependency array

  // Update displayAnnouncement when announcements or filters change
  useEffect(() => {
    if (filteredAnnouncements && Array.isArray(filteredAnnouncements)) {
      setDisplayAnnouncement(filteredAnnouncements);
    } else {
      setDisplayAnnouncement([]);
    }
  }, [announcements, filters]);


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
    if (window.confirm(t('confirmDelete'))) {
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        await axios.delete(`${API_BASE_URL}/api/announcements/${id}`, { // Using API_BASE_URL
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
          {t('title')}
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
            onClick={() => setShowMobileSearch(!showMobileSearch)} // Toggle mobile search visibility
          >
            <Search size={16} />
            {t('searchBtn')}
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
            <span className="hidden md:inline">{t('filtersBtn')}</span>{" "}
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
                placeholder={t('status')}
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
                placeholder={t('targetAudience')}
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
                  {t('tableHeaderTitle')}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('tableHeaderContent')}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('tableHeaderTarget')}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('tableHeaderStatus')}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('tableHeaderDates')}
                </th>
                <th
                  scope="col"
                  className="relative px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {t('tableHeaderActions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                      <h3 className="text-lg font-semibold mb-1">{t('loading')}</h3>
                    </div>
                  </td>
                </tr>
              ) : safeDisplayAnnouncement.length > 0 ? (
                safeDisplayAnnouncement.map((announcement) => (
                  <tr key={announcement._id} className="hover:bg-gray-50"> {/* Use _id for key */}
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
                        const getTargetDisplayNames = (targetGroups) => {
                          if (!targetGroups || !Array.isArray(targetGroups) || targetGroups.length === 0) {
                            return [t('noTargets')];
                          }

                          const displayNames = {
                            'all': t('targetAll'),
                            'all_students': t('targetStudents'),
                            'all_teachers': t('targetTeachers'),
                            'all_parents': t('targetParents'),
                            'staff': t('targetStaff')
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
                        {
                          announcement.status === 'active' ? t('statusActive')
                            : announcement.status === 'draft' ? t('statusDraft')
                              : t('statusExpired')
                        }
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>
                        {t('startDate')}:{" "}
                        <span className="font-medium">
                          {new Date(announcement.startDate).toLocaleDateString()} {/* Format date */}
                        </span>
                      </div>
                      <div>
                        {t('endDate')}:{" "}
                        <span className="font-medium">
                          {new Date(announcement.endDate).toLocaleDateString()} {/* Format date */}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <span
                          onClick={() => handleViewDetailsClick(announcement)}
                          className="text-blue-600 cursor-pointer hover:text-blue-800 text-lg"
                          title={t('view')}
                        >
                          👁️
                        </span>
                        <button
                          onClick={() => handleEditClick(announcement)}
                          className="text-indigo-600 hover:text-indigo-900 p-1 rounded-md hover:bg-indigo-50"
                          title={t('edit')}
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(announcement._id)}
                          className="text-red-600 hover:text-red-900 p-1 rounded-md hover:bg-red-50"
                          title={t('delete')}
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
                        {(announcements || []).length === 0
                          ? t('noAnnouncements')
                          : t('noMatching')}
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {(announcements || []).length === 0
                          ? t('getStarted')
                          : t('adjustSearch')}
                      </p>
                      {(announcements || []).length === 0 && (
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
        />
      )}
      {showDetailsModal && (
        <AnnouncementDetails
          onClose={() => setShowDetailsModal(false)}
          data={selectedAnnouncement}
          editable={isEditMode}
        />
      )}
    </div>
  );
}

export default AnnouncementsModule;