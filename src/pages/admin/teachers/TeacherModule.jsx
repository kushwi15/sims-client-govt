import React, { useState, useEffect, useMemo, useCallback } from 'react';
import AddEditTeacher from './AddEditTeacher';
import { Edit, Trash, Plus, Filter, X, Search } from 'lucide-react';
import Select from 'react-select';
import axios from 'axios';
import { useLanguage } from '../../../contexts/LanguageContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const content = {
  en: {
    searchPlaceholder: 'Search by ID, Name, Class Teacher, Email...',
    searchButton: 'Search',
    filtersButton: 'Filters',
    addTeacher: 'Add Teacher',
    empId: 'EMP ID',
    filterByEmpId: 'Filter by EMP ID',
    clearFilters: 'Clear all filters',
    profile: 'Profile',
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    classTeacher: 'Class Teacher',
    address: 'Address',
    actions: 'Actions',
    view: 'View',
    edit: 'Edit',
    delete: 'Delete',
    loading: 'Loading teachers...',
    fetchError: 'Failed to fetch teachers. Please try again later.',
    authError: 'Authentication token not found. Please log in.',
    noTeachers: 'No teachers yet!',
    getStarted: 'Get started by adding a new teacher record',
    noMatchingTeachers: 'No matching teachers found.',
    adjustSearch: 'Try adjusting your search or filter criteria',
    deleteConfirmation: 'Are you sure you want to delete this teacher record?',
  },
  te: {
    searchPlaceholder: 'ఐడి, పేరు, తరగతి టీచర్, ఈమెయిల్ ద్వారా శోధించండి...',
    searchButton: 'శోధన',
    filtersButton: 'వడపోతలు',
    addTeacher: 'ఉపాధ్యాయుని చేర్చండి',
    empId: 'ఉద్యోగి ఐడి',
    filterByEmpId: 'ఉద్యోగి ఐడి ద్వారా వడపోత',
    clearFilters: 'అన్ని వడపోతలను తొలగించండి',
    profile: 'ప్రొఫైల్',
    name: 'పేరు',
    email: 'ఈమెయిల్',
    phone: 'ఫోన్',
    classTeacher: 'తరగతి టీచర్',
    address: 'చిరునామా',
    actions: 'చర్యలు',
    view: 'చూడండి',
    edit: 'సవరించండి',
    delete: 'తొలగించండి',
    loading: 'ఉపాధ్యాయులను లోడ్ చేస్తోంది...',
    fetchError: 'ఉపాధ్యాయులను పొందడంలో విఫలమైంది. దయచేసి తర్వాత మళ్ళీ ప్రయత్నించండి.',
    authError: 'అధీకృత టోకెన్ దొరకలేదు. దయచేసి లాగిన్ చేయండి.',
    noTeachers: 'ఇంకా ఉపాధ్యాయులు లేరు!',
    getStarted: 'కొత్త ఉపాధ్యాయుల రికార్డును చేర్చడం ద్వారా ప్రారంభించండి',
    noMatchingTeachers: 'సరిపోలే ఉపాధ్యాయులు దొరకలేదు.',
    adjustSearch: 'మీ శోధన లేదా వడపోత ప్రమాణాలను సర్దుబాటు చేయడానికి ప్రయత్నించండి',
    deleteConfirmation: 'మీరు ఈ ఉపాధ్యాయుని రికార్డును తొలగించడానికి ఖచ్చితంగా ఉన్నారా?',
  },
};

function TeacherModule() {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);

  const [teachers, setTeachers] = useState([]);
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [filters, setFilters] = useState({
    empId: '',
    searchQuery: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const allClasses = Array.from(new Set(teachers.flatMap(t => t.class_teacher || []))).sort();
  const classOptions = allClasses.map(cls => ({ value: cls, label: cls }));

  useEffect(() => {
    const fetchTeachers = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        if (!token) {
          setError(currentContent.authError);
          setLoading(false);
          return;
        }

        const response = await axios.get(`${API_BASE_URL}/api/teachers/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setTeachers(response.data);
      } catch (err) {
        console.error('Error fetching teachers:', err);
        setError(currentContent.fetchError);
      } finally {
        setLoading(false);
      }
    };

    fetchTeachers();
  }, [currentContent.authError, currentContent.fetchError]);

  const handleAddEditSuccess = (data, mode) => {
    if (mode === 'add') {
      setTeachers([...teachers, data]);
    } else {
      setTeachers(teachers.map((t) => (t._id === data._id ? data : t)));
    }
  };

  const handleView = (teacher) => {
    setSelectedTeacher(teacher);
    setIsEditMode(false);
    setIsViewMode(true);
    setShowAddEditModal(true);
  };

  const handleEdit = (teacher) => {
    setSelectedTeacher(teacher);
    setIsEditMode(true);
    setIsViewMode(false);
    setShowAddEditModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm(currentContent.deleteConfirmation)) {
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        if (!token) {
          console.error(currentContent.authError);
          return;
        }

        await axios.delete(`${API_BASE_URL}/api/teachers/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setTeachers(teachers.filter((t) => t._id !== id));
      } catch (err) {
        console.error('Error deleting teacher:', err);
      }
    }
  };

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      empId: '',
      searchQuery: ''
    });
  };

  const activeFilterCount = Object.values(filters).filter(f => f && (typeof f !== 'object' || (f && f.value))).length;

  const filteredTeachers = teachers.filter(teacher => {
    const teacherEmpId = teacher.user_id?.toLowerCase() || '';
    const teacherName = teacher.full_name?.toLowerCase() || '';
    const teacherEmail = teacher.email?.toLowerCase() || '';
    const teacherPhone = teacher.phone?.toLowerCase() || '';
    const teacherAddress = teacher.address?.toLowerCase() || '';
    const teacherClassTeacher = teacher.class_teacher?.toLowerCase() || '';

    if (filters.empId && !teacherEmpId.includes(filters.empId.toLowerCase())) return false;

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const searchFields = [
        teacherEmpId,
        teacherName,
        teacherEmail,
        teacherPhone,
        teacherAddress,
        teacherClassTeacher
      ];
      return searchFields.some(field => field.includes(query));
    }

    return true;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg text-gray-600">{currentContent.loading}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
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
            className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm ${showFilters || activeFilterCount > 0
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
          <button
            onClick={() => {
              setSelectedTeacher(null);
              setIsEditMode(false);
              setIsViewMode(false);
              setShowAddEditModal(true);
            }}
            className='inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
          >
            <Plus size={16} className='mr-2' />
            <span>{currentContent.addTeacher}</span>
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
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.empId}</label>
              <input
                type="text"
                placeholder={currentContent.filterByEmpId}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                value={filters.empId}
                onChange={(e) => handleFilterChange('empId', e.target.value)}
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

      <div className="bg-white border border-gray-200 shadow overflow-hidden sm:rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 table-fixed">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[5%]">
                  {currentContent.profile}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[8%]">
                  {currentContent.empId}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[12%]">
                  {currentContent.name}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[15%]">
                  {currentContent.email}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[10%]">
                  {currentContent.phone}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[12%]">
                  {currentContent.classTeacher}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[15%]">
                  {currentContent.address}
                </th>
                <th scope="col" className="relative px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-[10%]">
                  {currentContent.actions}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTeachers.length > 0 ? (
                filteredTeachers.map((teacher) => (
                  <tr key={teacher._id} className='hover:bg-gray-50'>
                    <td className='px-6 py-4'>
                      {teacher.profile_image && (
                        <img 
                          src={teacher.profile_image} 
                          alt="Teacher Profile" 
                          className="w-10 h-10 rounded-full object-cover" 
                        />
                      )}
                    </td>
                    <td className='px-6 py-4 text-sm font-medium text-gray-900 break-words'>
                      {teacher.user_id}
                    </td>
                    <td className='px-6 py-4 text-sm text-gray-900 break-words'>
                      {teacher.full_name}
                    </td>
                    <td className='px-6 py-4 text-sm text-gray-500 break-all'>
                      {teacher.email}
                    </td>
                    <td className='px-6 py-4 text-sm text-gray-500 break-words'>
                      {teacher.phone}
                    </td>
                    <td className='px-6 py-4 text-sm text-gray-500 break-words'>
                      {teacher.class_teacher || '-'}
                    </td>
                    <td className='px-6 py-4 text-sm text-gray-500 break-words'>
                      {teacher.address}
                    </td>
                    <td className='px-6 py-4 text-right text-sm font-medium'>
                      <div className="flex items-center justify-end gap-2">
                        <span
                          onClick={() => handleView(teacher)}
                          className='text-blue-600 cursor-pointer hover:text-blue-800 text-lg'
                          title={currentContent.view}
                        >
                          👁️
                        </span>
                        <button
                          onClick={() => handleEdit(teacher)}
                          className="text-indigo-600 hover:text-indigo-900 p-1 rounded-md hover:bg-indigo-50"
                          title={currentContent.edit}
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(teacher._id)}
                          className="text-red-600 hover:text-red-900 p-1 rounded-md hover:bg-red-50"
                          title={currentContent.delete}
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <Search size={40} className='mb-3 text-gray-400' />
                      <h3 className='text-lg font-semibold mb-1'>
                        {teachers.length === 0 ? currentContent.noTeachers : currentContent.noMatchingTeachers}
                      </h3>
                      <p className='mt-1 text-sm text-gray-600'>
                        {teachers.length === 0 ? currentContent.getStarted : currentContent.adjustSearch}
                      </p>
                      {teachers.length === 0 && (
                        <button
                          onClick={() => {
                            setSelectedTeacher(null);
                            setIsEditMode(false);
                            setIsViewMode(false);
                            setShowAddEditModal(true);
                          }}
                          className='mt-6 inline-flex items-center px-5 py-2.5 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200'
                        >
                          <Plus size={20} className='mr-2' />
                          {currentContent.addTeacher}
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

      {showAddEditModal && (
        <AddEditTeacher
          onClose={() => setShowAddEditModal(false)}
          onSave={handleAddEditSuccess}
          existingTeachers={teachers}
          teacherData={selectedTeacher}
          isEditMode={isEditMode}
          isViewMode={isViewMode}
        />
      )}
    </div>
  );
}

export default TeacherModule;