import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import {
  Card,
  CardContent,
  Avatar,
  IconButton,
} from '@mui/material';
import {
  Edit,
  Trash,
  Plus,
  Filter,
  Search,
  Users,
  CheckCircle,
  Briefcase,
  FileText,
} from 'lucide-react';
import Select from 'react-select';

import ViewEditStudent from './ViewEditStudent';
import api from '../../../utils/axiosConfig';
import { parentAPI } from '../../../services/api';
import { useLanguage } from '../../../contexts/LanguageContext';

const content = {
  en: {
    totalStudents: 'Total Students',
    allStudents: 'All Students',
    currentStudents: 'Current Students',
    migratedStudents: 'Migrated Students',
    studentRecords: 'Student Records',
    searchPlaceholder: 'Search students...',
    filters: 'Filters',
    clearFilters: 'Clear Filters',
    admissionNo: 'Admission No.',
    studentId: 'Student ID',
    studentName: 'Name',
    studentClass: 'Class',
    rollNo: 'Roll No',
    studentType: 'Student Type',
    parentId: 'Parent ID',
    actions: 'ACTIONS',
    avatar: 'Avatar',
    noRecordsFound: 'No student records found matching your criteria. Try adjusting your search or filter criteria.',
    loading: 'Loading students...',
    fetchError: 'Failed to fetch students',
    deleteConfirmation: 'Are you sure you want to delete this student record?',
    deleteError: 'Error deleting student:',
    saveError: 'Failed to save student: ',
    addSuccess: 'Student added successfully!',
    updateSuccess: 'Student updated successfully!',
    allClasses: 'All Classes',
    allTypes: 'All Types',
    currentStudentType: 'Current Student',
    migratedStudentType: 'Migrated Student',
    addStudent: 'Add Student'
  },
  te: {
    totalStudents: 'మొత్తం విద్యార్థులు',
    allStudents: 'అన్ని విద్యార్థులు',
    currentStudents: 'ప్రస్తుత విద్యార్థులు',
    migratedStudents: 'వచ్చి చేరిన విద్యార్థులు',
    studentRecords: 'విద్యార్థి రికార్డులు',
    searchPlaceholder: 'విద్యార్థులను శోధించండి...',
    filters: 'వడపోతలు',
    clearFilters: 'వడపోతలను తొలగించు',
    admissionNo: 'అడ్మిషన్ నెం.',
    studentId: 'విద్యార్థి ఐడి',
    studentName: 'పేరు',
    studentClass: 'తరగతి',
    rollNo: 'రోల్ నెం',
    studentType: 'విద్యార్థి రకం',
    parentId: 'తల్లిదండ్రుల ఐడి',
    actions: 'చర్యలు',
    avatar: 'చిత్రం',
    noRecordsFound: 'మీ ప్రమాణాలకు సరిపోయే విద్యార్థి రికార్డులు కనుగొనబడలేదు. మీ శోధన లేదా వడపోత ప్రమాణాలను సర్దుబాటు చేయడానికి ప్రయత్నించండి.',
    loading: 'విద్యార్థులను లోడ్ చేస్తోంది...',
    fetchError: 'విద్యార్థులను పొందడంలో విఫలమైంది',
    deleteConfirmation: 'మీరు ఈ విద్యార్థి రికార్డును తొలగించడానికి ఖచ్చితంగా ఉన్నారా?',
    deleteError: 'విద్యార్థిని తొలగించడంలో లోపం:',
    saveError: 'విద్యార్థిని సేవ్ చేయడంలో విఫలమైంది: ',
    addSuccess: 'విద్యార్థి విజయవంతంగా చేర్చబడ్డారు!',
    updateSuccess: 'విద్యార్థి విజయవంతంగా నవీకరించబడ్డారు!',
    allClasses: 'అన్ని తరగతులు',
    allTypes: 'అన్ని రకాలు',
    currentStudentType: 'ప్రస్తుత విద్యార్థి',
    migratedStudentType: 'వచ్చి చేరిన విద్యార్థి',
    addStudent: 'విద్యార్థిని చేర్చండి'
  }
};

const StudentModule = () => {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    searchQuery: '',
    class: 'all',
    studentId: '',
    admissionNo: '',
    studentType: 'all',
  });

  const [showFilters, setShowFilters] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const [openViewEditModal, setOpenViewEditModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const [parentOptions, setParentOptions] = useState([]);
  const [parentOptionsLoading, setParentOptionsLoading] = useState(true);

  const totalStudents = students.length;
  const totalCurrent = students.filter(s => s.studentType === 'Current Student').length;
  const totalMigrated = students.filter(s => s.studentType === 'Migrated Student').length;

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      searchQuery: '',
      class: 'all',
      studentId: '',
      admissionNo: '',
      studentType: 'all',
    });
  };

  const activeFilterCount = Object.values(filters).filter(f => f && f !== 'all').length;


  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const { searchQuery, class: selectedClass, studentId: filterStudentId, admissionNo: filterAdmissionNo, studentType: filterStudentType } = filters;

      const matchesSearch =
        searchQuery === '' ||
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.parentDisplay.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.admissionNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.section.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesClass = selectedClass === 'all' || student.class === selectedClass;
      const matchesStudentId = filterStudentId === '' || student.studentId.toLowerCase().includes(filterStudentId.toLowerCase());
      const matchesAdmissionNo = filterAdmissionNo === '' || student.admissionNo.toLowerCase().includes(filterAdmissionNo.toLowerCase());
      const matchesStudentType = filterStudentType === 'all' || student.studentType === filterStudentType;

      return matchesSearch && matchesClass && matchesStudentId && matchesAdmissionNo && matchesStudentType;
    });
  }, [students, filters]);

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/students/under-my-admin');
        const mapped = (res.data || []).map(s => ({
          id: s._id,
          admissionNo: s.admission_number,
          studentId: s.user_id,
          password: '',
          name: s.full_name,
          rollNumber: s.rollNumber || '',
          section: s.section || '',
          class: s.class_id || '',
          parent: Array.isArray(s.parent_id) && s.parent_id.length > 0 ? s.parent_id.map(p => p._id) : [],
          parentDisplay: Array.isArray(s.parent_id) && s.parent_id.length > 0
            ? s.parent_id
                .map(p => {
                  if (p.full_name && p.user_id) return `${p.full_name}(${p.user_id})`;
                  if (p.full_name) return p.full_name;
                  if (p.user_id) return p.user_id;
                  return '';
                })
                .filter(Boolean)
                .join(', ')
            : '',
          status: s.status,
          avatar: s.profile_image || '',
          address: s.address,
          gender: s.gender,
          dateOfBirth: s.date_of_birth ? s.date_of_birth.substring(0, 10) : '',
          studentType: s.student_type,
          previousSchoolName: s.previous_school_name || '',
          previousSchoolAddress: s.previous_school_address || '',
          previousSchoolPhoneNumber: s.previous_school_phone_number || '',
          previousSchoolStartDate: s.previous_school_start_date ? s.previous_school_start_date.substring(0, 10) : '',
          previousSchoolEndDate: s.previous_school_end_date ? s.previous_school_end_date.substring(0, 10) : '',
          documents: s.documents || [],
        }));
        setStudents(mapped);
      } catch (err) {
        setError(err.message || currentContent.fetchError);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [currentContent.fetchError]);

  useEffect(() => {
    const fetchParents = async () => {
      setParentOptionsLoading(true);
      try {
        const res = await parentAPI.getAllParentsUnderMyAdmin();
        setParentOptions(
          (res.data || []).map(p => ({
            value: p._id,
            label: `${p.full_name} (${p.user_id || p._id})`,
            userId: p.user_id || p._id,
            fullName: p.full_name
          }))
        );
      } catch (err) {
        setParentOptions([]);
      } finally {
        setParentOptionsLoading(false);
      }
    };
    fetchParents();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm(currentContent.deleteConfirmation)) {
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        await api.delete(`/students/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        setStudents(students.filter(student => student.id !== id));
      } catch (error) {
        alert(currentContent.deleteError + (error.message || 'Unknown error'));
      }
    }
  };

  const classes = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
  const classOptions = useMemo(() => [
    { value: 'all', label: currentContent.allClasses },
    ...classes.map(cls => ({ value: cls, label: cls }))
  ], [currentContent.allClasses]);

  const studentTypeOptions = useMemo(() => [
    { value: 'all', label: currentContent.allTypes },
    { value: 'Current Student', label: currentContent.currentStudentType },
    { value: 'Migrated Student', label: currentContent.migratedStudentType },
  ], [currentContent.allTypes, currentContent.currentStudentType, currentContent.migratedStudentType]);


  const uploadFile = async (file) => {
    const uploadFile = new FormData();
    uploadFile.append("file", file);
    uploadFile.append("upload_preset", "sims_development");
    uploadFile.append("cloud_name", "duxyycuty");
    const response = await axios.post('https://api.cloudinary.com/v1_1/duxyycuty/image/upload', uploadFile);
    return response.data.url;
  };

  const mapToBackend = (studentData) => {
    return {
      user_id: studentData.studentId,
      password: studentData.password,
      full_name: studentData.name,
      admission_number: studentData.admissionNo,
      date_of_birth: studentData.dateOfBirth,
      gender: studentData.gender,
      address: studentData.address,
      parent_id: Array.isArray(studentData.parent) ? studentData.parent : studentData.parent ? [studentData.parent] : [],
      class_id: studentData.class,
      status: studentData.status,
      student_type: studentData.studentType,
      previous_school_name: studentData.previousSchoolName,
      previous_school_address: studentData.previousSchoolAddress,
      previous_school_phone_number: studentData.previousSchoolPhoneNumber,
      previous_school_start_date: studentData.previousSchoolStartDate,
      previous_school_end_date: studentData.previousSchoolEndDate,
      profile_image: studentData.avatar || undefined,
      documents: studentData.documents || [],
      rollNumber: studentData.rollNumber,
      section: studentData.section,
    };
  };

  const handleSaveStudent = async (studentData) => {
    try {
      const isNew = !studentData.id;
      const backendData = {
        ...mapToBackend(studentData),
        parent_id: studentData.parent || [],
      };
      if (isNew) {
        const res = await api.post('/students', backendData);
        const newStudent = res.data;
        setStudents(prev => [...prev, {
          ...studentData,
          id: newStudent._id,
        }]);
        alert(currentContent.addSuccess);
      } else {
        await api.put(`/students/${studentData.id}`, backendData);
        setStudents(prev => prev.map(s => s.id === studentData.id ? studentData : s));
        alert(currentContent.updateSuccess);
      }
      setOpenViewEditModal(false);
      setSelectedStudent(null);
      setIsEditMode(false);
    } catch (error) {
      alert(currentContent.saveError + (error.message || 'Unknown error'));
    }
  };

  const handleAddClick = () => {
    setSelectedStudent(null);
    setIsEditMode(true);
    setOpenViewEditModal(true);
  };

  const handleView = (student) => {
    setSelectedStudent(student);
    setIsEditMode(false);
    setOpenViewEditModal(true);
  };

  const handleEdit = (student) => {
    setSelectedStudent(student);
    setIsEditMode(true);
    setOpenViewEditModal(true);
  };

  if (loading) return <div className="p-8 text-center">{currentContent.loading}</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      <div className="hidden sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        <div className="relative bg-white rounded-xl overflow-hidden border border-gray-200 shadow-md">
          <div className="p-4 sm:p-6">
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-blue-100 flex items-center justify-center shadow-sm">
                <Users size={24} className="text-blue-600" />
              </div>
            </div>
            <div className="mt-2">
              <div className="flex items-center space-x-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-xs font-medium text-gray-500">{currentContent.allStudents}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">{currentContent.totalStudents}</h3>
              <div className="bg-gray-50 rounded-lg p-2 sm:p-3 border border-gray-100">
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{totalStudents}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="relative bg-white rounded-xl overflow-hidden border border-gray-200 shadow-md">
          <div className="p-4 sm:p-6">
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-green-100 flex items-center justify-center shadow-sm">
                <CheckCircle size={24} className="text-green-600" />
              </div>
            </div>
            <div className="mt-2">
              <div className="flex items-center space-x-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-medium text-gray-500">{currentContent.currentStudents}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">{currentContent.currentStudents}</h3>
              <div className="bg-gray-50 rounded-lg p-2 sm:p-3 border border-gray-100">
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{totalCurrent}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="relative bg-white rounded-xl overflow-hidden border border-gray-200 shadow-md">
          <div className="p-4 sm:p-6">
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-yellow-100 flex items-center justify-center shadow-sm">
                <Briefcase size={24} className="text-yellow-600" />
              </div>
            </div>
            <div className="mt-2">
              <div className="flex items-center space-x-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                <span className="text-xs font-medium text-gray-500">{currentContent.migratedStudents}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">{currentContent.migratedStudents}</h3>
              <div className="bg-gray-50 rounded-lg p-2 sm:p-3 border border-gray-100">
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{totalMigrated}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">{currentContent.studentRecords}</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative flex-grow w-full md:w-[400px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder={currentContent.searchPlaceholder}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={filters.searchQuery}
              onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex-shrink-0 flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            <Filter size={18} /> {currentContent.filters} {activeFilterCount > 0 && <span className="ml-1 px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full">{activeFilterCount}</span>}
          </button>
          <button
            onClick={handleAddClick}
            className="flex-shrink-0 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md shadow-sm text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            <Plus size={18} /> {currentContent.addStudent}
          </button>
        </div>
      </div>
      {showFilters && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 animate-fade-in grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="admission-no-filter" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.admissionNo}</label>
            <input
              id="admission-no-filter"
              type="text"
              placeholder={currentContent.admissionNo}
              className="block w-full border border-gray-300 rounded-md shadow-sm p-2"
              value={filters.admissionNo}
              onChange={(e) => handleFilterChange('admissionNo', e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="student-id-filter" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.studentId}</label>
            <input
              id="student-id-filter"
              type="text"
              placeholder={currentContent.studentId}
              className="block w-full border border-gray-300 rounded-md shadow-sm p-2"
              value={filters.studentId}
              onChange={(e) => handleFilterChange('studentId', e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="class-filter" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.studentClass}</label>
            <Select
              id="class-filter"
              options={classOptions}
              value={classOptions.find(option => option.value === filters.class)}
              onChange={(selected) => handleFilterChange('class', selected.value)}
              className="basic-single"
              classNamePrefix="select"
            />
          </div>
          <div>
            <label htmlFor="student-type-filter" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.studentType}</label>
            <Select
              id="student-type-filter"
              options={studentTypeOptions}
              value={studentTypeOptions.find(option => option.value === filters.studentType)}
              onChange={(selected) => handleFilterChange('studentType', selected.value)}
              className="basic-single"
              classNamePrefix="select"
            />
          </div>
          <div className="md:col-span-3 flex justify-end gap-2 mt-2">
            <button
              onClick={clearFilters}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              {currentContent.clearFilters}
            </button>
          </div>
        </div>
      )}
      <div className="bg-white border border-gray-200 shadow overflow-x-auto rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {currentContent.avatar}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {currentContent.admissionNo}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {currentContent.studentId}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {currentContent.studentName}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {currentContent.studentClass}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {currentContent.rollNo}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {currentContent.studentType}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {currentContent.parentId}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {currentContent.actions}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Avatar src={student.avatar} alt={student.name} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {student.admissionNo}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {student.studentId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {student.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {student.class} {student.section && `(${student.section})`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {student.rollNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {student.studentType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {student.parentDisplay}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <IconButton
                        onClick={() => handleView(student)}
                        color="primary"
                        size="small"
                      >
                        <FileText size={20} />
                      </IconButton>
                      <IconButton
                        onClick={() => handleEdit(student)}
                        color="primary"
                        size="small"
                      >
                        <Edit size={20} />
                      </IconButton>
{/*                       <IconButton
                        onClick={() => handleDelete(student.id)}
                        color="secondary"
                        size="small"
                      >
                        <Trash size={20} />
                      </IconButton> */}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                  <p className="text-center text-gray-500 py-4">
                    {currentContent.noRecordsFound}
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {openViewEditModal && !parentOptionsLoading && (
        <ViewEditStudent
          onClose={() => { setOpenViewEditModal(false); setSelectedStudent(null); setIsEditMode(false); }}
          onSave={handleSaveStudent}
          data={selectedStudent}
          editable={isEditMode}
          existingStudents={students}
          uploadFile={uploadFile}
          parentOptions={parentOptions}
        />
      )}
    </div>
  );
};

export default StudentModule;