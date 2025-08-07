import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  PlusCircle,
  Trash2,
  X,
  Pencil,
  BookText,
  User,
  Info,
  CheckCircle,
  Save,
  ChevronDown
} from 'lucide-react';
import { teacherAPI } from '../../../services/api'; // Assuming this path is correct and teacherAPI uses the base URL
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

// Translation object for all UI text
const content = {
  en: {
    subjectManagement: 'Subject Management',
    addSubject: 'Add Subject',
    addNewSubject: 'Add New Subject',
    editSubject: 'Edit Subject',
    selectClass: 'Select Class',
    selectSection: 'Select Section(s)',
    selectSectionPlaceholder: 'Select Section(s)',
    selectClassFirst: 'Select a Class first',
    subjectName: 'Subject Name',
    teachers: 'Teachers',
    addAnotherTeacher: 'Add Another Teacher',
    employeeId: 'Employee ID',
    teacherName: 'Teacher Name',
    cancel: 'Cancel',
    saveChanges: 'Save Changes',
    addSubjectBtn: 'Add Subject',
    saving: 'Saving...',
    adding: 'Adding...',
    actions: 'Actions',
    noTeachersAssigned: 'No teachers assigned',
    noSubjectsFound: (selectedClass) => `No subjects found${selectedClass !== 'All Classes' ? ` for ${selectedClass}` : ''} matching your criteria.`,
    subject: 'Subject',
    classSection: 'Class & Section',
    teachersHeader: 'Teachers',
    alertRequired: 'Subject Name, Class, and at least one Section are required.',
    alertTeacherRequired: 'At least one teacher (with Employee ID and Name) is required for the subject.',
    alertAddSuccess: (name, grade, sections) => `Subject "${name}" added successfully to ${grade} ${sections}!`,
    alertUpdateSuccess: 'Subject updated successfully!',
    alertDeleteSuccess: 'Subject deleted successfully!',
    alertLoadError: 'Failed to load data',
    alertAddError: 'Failed to add subject',
    alertUpdateError: 'Failed to update subject',
    alertDeleteError: 'Failed to delete subject',
    confirmDelete: (name) => `Are you sure you want to delete "${name}"? This action cannot be undone.`,
    confirmAction: 'Confirm Action',
    delete: 'Delete',
    allClasses: 'All Classes',
    allSections: 'All Sections',
    loading: 'Loading...',
    edit: 'Edit Subject',
    add: 'Add New Subject',
    noSectionsAvailable: 'No sections available for this class.',
  },
  te: {
    subjectManagement: 'విషయ నిర్వహణ',
    addSubject: 'విషయం జోడించండి',
    addNewSubject: 'కొత్త విషయాన్ని జోడించండి',
    editSubject: 'విషయాన్ని సవరించండి',
    selectClass: 'తరగతిని ఎంచుకోండి',
    selectSection: 'విభాగాన్ని(లను) ఎంచుకోండి',
    selectSectionPlaceholder: 'విభాగాన్ని(లను) ఎంచుకోండి',
    selectClassFirst: 'మొదట తరగతిని ఎంచుకోండి',
    subjectName: 'విషయ పేరు',
    teachers: 'ఉపాధ్యాయులు',
    addAnotherTeacher: 'మరొక ఉపాధ్యాయుడిని జోడించండి',
    employeeId: 'ఉద్యోగి ఐడి',
    teacherName: 'ఉపాధ్యాయుని పేరు',
    cancel: 'రద్దు చేయండి',
    saveChanges: 'మార్పులను సేవ్ చేయండి',
    addSubjectBtn: 'విషయం జోడించండి',
    saving: 'సేవ్ చేస్తోంది...',
    adding: 'జోడిస్తోంది...',
    actions: 'చర్యలు',
    noTeachersAssigned: 'ఉపాధ్యాయులు నియమించబడలేదు',
    noSubjectsFound: (selectedClass) => `మీ ప్రమాణాలకు సరిపోయే${selectedClass !== 'All Classes' ? ` ${selectedClass} కోసం` : ''} విషయాలు కనుగొనబడలేదు.`,
    subject: 'విషయం',
    classSection: 'తరగతి & విభాగం',
    teachersHeader: 'ఉపాధ్యాయులు',
    alertRequired: 'విషయ పేరు, తరగతి మరియు కనీసం ఒక విభాగం అవసరం.',
    alertTeacherRequired: 'విషయానికి కనీసం ఒక ఉపాధ్యాయుడు (ఉద్యోగి ఐడి మరియు పేరు) అవసరం.',
    alertAddSuccess: (name, grade, sections) => `"${name}" అనే విషయాన్ని ${grade} ${sections}కి విజయవంతంగా జోడించబడింది!`,
    alertUpdateSuccess: 'విషయం విజయవంతంగా నవీకరించబడింది!',
    alertDeleteSuccess: 'విషయం విజయవంతంగా తొలగించబడింది!',
    alertLoadError: 'డేటాను లోడ్ చేయడంలో విఫలమైంది',
    alertAddError: 'విషయాన్ని జోడించడంలో విఫలమైంది',
    alertUpdateError: 'విషయాన్ని నవీకరించడంలో విఫలమైంది',
    alertDeleteError: 'విషయాన్ని తొలగించడంలో విఫలమైంది',
    confirmDelete: (name) => `"${name}" అనే విషయాన్ని తొలగించడానికి మీరు ఖచ్చితంగా ఉన్నారా? ఈ చర్యను తిరస్కరించలేరు.`,
    confirmAction: 'చర్యను నిర్ధారించండి',
    delete: 'తొలగించు',
    allClasses: 'అన్ని తరగతులు',
    allSections: 'అన్ని విభాగాలు',
    loading: 'లోడ్ చేస్తోంది...',
    edit: 'విషయాన్ని సవరించండి',
    add: 'కొత్త విషయాన్ని జోడించండి',
    noSectionsAvailable: 'ఈ తరగతికి విభాగాలు లేవు.',
  }
};

const classOptions = [content.en.allClasses, 'Nursery', 'LKG', 'UKG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'];

// Create axios instance for direct backend calls
const backendAPI = axios.create({
  baseURL: `${API_BASE_URL}/api`, // Use API_BASE_URL here
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
backendAPI.interceptors.request.use(
  (config) => {
    const token = JSON.parse(localStorage.getItem('authToken'));
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Helper function to extract grade and section(s) from a combined class_name
// Now handles multiple sections, comma-separated (e.g., "Class 1", "A,B")
const parseFullClassName = (fullClassName) => {
  if (!fullClassName) return { grade: '', sections: [] };

  const parts = fullClassName.split(',').map(p => p.trim());
  let grade = '';
  let sections = [];

  // Determine the grade based on the first part
  const firstPart = parts[0];

  // Try to match standard numbered classes like "1A", "10B"
  const numberedClassMatch = firstPart.match(/^(\d+)([A-Za-z\s]*)$/); // Allow spaces in section part for parsing
  if (numberedClassMatch) {
    grade = `Class ${numberedClassMatch[1]}`;
    // Extract sections from each part, handling both "1A" and "A" (if provided as "1A,B")
    sections = parts.map(p => {
      const match = p.match(/^(\d*)([A-Za-z\s]*)$/);
      return match ? match[2].toUpperCase().trim() : ''; // Get the letter part, trim
    }).filter(s => s.length > 0); // Remove empty strings
  } else {
    // Try to match pre-primary classes like "NurseryMorningBatch"
    for (const gradeOpt of ['Nursery', 'LKG', 'UKG']) {
      const gradePart = gradeOpt.replace(/\s/g, ''); // "Nursery"
      if (firstPart.startsWith(gradePart)) {
        grade = gradeOpt;
        sections = parts.map(p => {
          let section = p.substring(gradePart.length);
          section = section.replace(/([A-Z])/g, ' $1').trim(); // "MorningBatch" -> "Morning Batch"
          return section;
        }).filter(s => s.length > 0);
        break;
      }
    }
  }

  // Fallback for cases where fullClassName might just be a grade (e.g., "Class 1" with no section)
  if (!grade && classOptions.includes(firstPart)) {
    grade = firstPart;
    sections = []; // No sections explicitly parsed
  }

  return { grade, sections: [...new Set(sections)] }; // Ensure unique sections
};


// Custom Confirmation Modal Component with translation
const CustomConfirmModal = ({ message, onConfirm, onCancel }) => {
  const { isEnglish } = useLanguage();
  const currentContent = isEnglish ? content.en : content.te;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">{currentContent.confirmAction}</h3>
        <p className="text-gray-700 mb-6">{message}</p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md font-semibold hover:bg-gray-300 transition duration-200"
          >
            {currentContent.cancel}
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-md font-semibold hover:bg-red-700 shadow-sm transition duration-200"
          >
            {currentContent.delete}
          </button>
        </div>
      </div>
    </div>
  );
};


const SubjectModule = () => {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);
  // State
  const [subjects, setSubjects] = useState([]); // All subjects from backend
  const [selectedClass, setSelectedClass] = useState('All Classes'); // Default to Nursery (main page dropdown for class)
  const [selectedSectionMainPage, setSelectedSectionMainPage] = useState(''); // New: For main page section dropdown
  const [filteredSubjects, setFilteredSubjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();

  // State for the Add/Edit form
  const [newSubject, setNewSubject] = useState({
    name: '',
    selectedGrade: '',
    selectedSections: [],
    teachers: [{ empId: '', name: '' }],
    maxMarks: 100,
    passingMarks: 35,
    category: ''
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [alert, setAlert] = useState({ message: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [teacherSuggestions, setTeacherSuggestions] = useState([]);
  const [teacherLoading, setTeacherLoading] = useState(false);
  const teacherTimeout = useRef();

  // New state to store all classes from the /api/classes endpoint for dynamic sections
  const [allSchoolClasses, setAllSchoolClasses] = useState([]);
  const [predefinedSections, setPredefinedSections] = useState({});
  const sectionDropdownRef = useRef(null);
  const [isSectionDropdownOpen, setIsSectionDropdownOpen] = useState(false); // To manage custom dropdown visibility for modal


  // State for custom confirmation modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [subjectToDeleteId, setSubjectToDeleteId] = useState(null);
  const [subjectToDeleteName, setSubjectToDeleteName] = useState('');


  // Fetch all subjects and all school classes on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch subjects
        const subjectsRes = await backendAPI.get('/subjects');
        setSubjects(subjectsRes.data);

        // Fetch all classes from the school
        const classesRes = await backendAPI.get('/classes');
        setAllSchoolClasses(classesRes.data);

        // Fetch predefined sections
        try {
          const sectionsRes = await backendAPI.get('/classes/sections');
          setPredefinedSections(sectionsRes.data);
        } catch (sectionsErr) {
          console.warn('Failed to fetch predefined sections, using fallback:', sectionsErr);
          // Continue with fallback sections
        }

      } catch (err) {
      setAlert({ message: err.response?.data?.message || err.message || currentContent.alertLoadError, type: 'error' });
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  // Close custom dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sectionDropdownRef.current && !sectionDropdownRef.current.contains(event.target)) {
        setIsSectionDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Update filtered subjects when selectedClass, selectedSectionMainPage, searchTerm, or subjects change
  useEffect(() => {
    let results = subjects.filter(subject => {
      const { grade, sections } = parseFullClassName(subject.className); // Get grade and sections from subject's className
      
      // If "All Classes" is selected, don't filter by grade
      const gradeMatch = selectedClass === 'All Classes' || grade === selectedClass;

      // If a section is selected on the main page, filter by it
      const sectionMatch = selectedSectionMainPage === '' || sections.includes(selectedSectionMainPage);

      return gradeMatch && sectionMatch;
    });

    if (searchTerm) {
      results = results.filter(subject =>
        subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subject.className.toLowerCase().includes(searchTerm.toLowerCase()) || // Include full class name in search
        (subject.teachers || []).some(teacher =>
          teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          teacher.empId.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
    setFilteredSubjects(results);
  }, [searchTerm, subjects, selectedClass, selectedSectionMainPage]); // Added selectedSectionMainPage

  // Get unique sections for a selected grade from predefined sections
  const getSectionsForGrade = (grade) => {
    if (!grade) return [];
    
    // If "All Classes" is selected, return all available sections
    if (grade === 'All Classes') {
      const allSections = new Set();
      Object.values(predefinedSections).forEach(sections => {
        sections.forEach(section => allSections.add(section));
      });
      return Array.from(allSections).sort();
    }
    
    // Use predefined sections if available
    if (predefinedSections[grade]) {
      return predefinedSections[grade];
    }
    
    // Fallback to default sections based on grade
    const fallbackSections = {
      'Nursery': ['Morning Batch', 'Afternoon Batch'],
      'LKG': ['Morning Batch', 'Afternoon Batch'],
      'UKG': ['Morning Batch', 'Afternoon Batch'],
      'Class 1': ['A', 'B', 'C', 'D', 'E', 'F'],
      'Class 2': ['A', 'B', 'C', 'D', 'E', 'F'],
      'Class 3': ['A', 'B', 'C', 'D', 'E', 'F'],
      'Class 4': ['A', 'B', 'C', 'D', 'E', 'F'],
      'Class 5': ['A', 'B', 'C', 'D', 'E', 'F'],
      'Class 6': ['A', 'B', 'C', 'D', 'E', 'F'],
      'Class 7': ['A', 'B', 'C', 'D', 'E', 'F'],
      'Class 8': ['A', 'B', 'C', 'D', 'E', 'F'],
      'Class 9': ['A', 'B', 'C', 'D', 'E', 'F'],
      'Class 10': ['A', 'B', 'C', 'D', 'E', 'F']
    };
    
    return fallbackSections[grade] || [];
  };


  // Add teacher field in form
  const addTeacherField = () => {
    setNewSubject(prev => ({
      ...prev,
      teachers: [...prev.teachers, { empId: '', name: '' }]
    }));
  };

  // Remove teacher field in form
  const removeTeacherField = (index) => {
    const updatedTeachers = [...newSubject.teachers];
    updatedTeachers.splice(index, 1);
    setNewSubject(prev => ({
      ...prev,
      teachers: updatedTeachers
    }));
  };

  // Handle teacher input change
  const handleTeacherChange = (index, field, value) => {
    const updatedTeachers = [...newSubject.teachers];
    updatedTeachers[index][field] = value;
    setNewSubject(prev => ({
      ...prev,
      teachers: updatedTeachers
    }));
  };

  const resetForm = () => {
    // If "All Classes" is selected, default to the first available class for the form
    const defaultGrade = selectedClass === 'All Classes' ? 'All Classes' : selectedClass;
    setNewSubject({
      name: '',
      selectedGrade: defaultGrade, // Default to the currently selected class on the main page
      selectedSections: [], // Reset to empty array
      teachers: [{ empId: '', name: '' }],
      maxMarks: 100,
      passingMarks: 35,
      category: ''
    });
    setEditingSubject(null);
    setShowAddForm(false);
  };

  // Helper to construct full className for backend (e.g., "Class 1", ["A", "B"] -> "1A,1B")
  const constructFullClassName = (grade, sections) => {
    if (!grade || sections.length === 0) return '';

    const cleanGradeNum = grade.replace('Class ', '').replace(/\s/g, ''); // "Nursery", "1"

    // Construct the combined string based on grade type
    return sections.map(sec => {
      const cleanSection = sec.replace(/\s/g, ''); // "Morning Batch" -> "MorningBatch"
      if (grade.startsWith('Class ')) {
        return `${cleanGradeNum}${cleanSection}`;
      } else {
        return `${cleanGradeNum}${cleanSection}`; // For Nursery, LKG, UKG
      }
    }).join(',');
  };


  // Add new subject (backend)
  const handleAddSubject = async () => {
    const { name, selectedGrade, selectedSections, teachers, maxMarks, passingMarks, category } = newSubject;

    if (!name || !selectedGrade || selectedSections.length === 0) {
      setAlert({ message: currentContent.alertRequired, type: 'error' });
      return;
    }
    const validTeachers = teachers.filter(t => t.empId && t.name);
    if (validTeachers.length === 0) {
      setAlert({ message: currentContent.alertTeacherRequired, type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const fullClassName = constructFullClassName(selectedGrade, selectedSections);
      const payload = {
        name,
        className: fullClassName, // Send the combined class name(s)
        teachers: validTeachers,
        maxMarks,
        passingMarks,
        category,
        admin_id: user?.profile?._id || user?.profile?.userId || user?.profile?.user_id || ''
      };
      await backendAPI.post('/subjects', payload);
      setAlert({ message: currentContent.alertAddSuccess(name, selectedGrade, selectedSections.join(', ')), type: 'success' });
      resetForm();
      // Re-fetch all data to update tables correctly
      const subjectsRes = await backendAPI.get('/subjects');
      setSubjects(subjectsRes.data);
      const classesRes = await backendAPI.get('/classes');
      setAllSchoolClasses(classesRes.data);
      try {
        const sectionsRes = await backendAPI.get('/classes/sections');
        setPredefinedSections(sectionsRes.data);
      } catch (sectionsErr) {
        console.warn('Failed to refetch predefined sections:', sectionsErr);
      }

    } catch (err) {
      setAlert({ message: err.response?.data?.message || err.message || currentContent.alertAddError, type: 'error' });
    }
    setLoading(false);
  };

  // Delete subject (backend) with custom confirmation
  const handleDeleteConfirmation = (id, name) => {
    setSubjectToDeleteId(id);
    setSubjectToDeleteName(name);
    setShowConfirmModal(true);
  };

  const handleDeleteSubject = async () => {
    setShowConfirmModal(false); // Close the confirmation modal
    if (!subjectToDeleteId) return;

    setLoading(true);
    try {
      await backendAPI.delete(`/subjects/${subjectToDeleteId}`);
      setAlert({ message: currentContent.alertDeleteSuccess, type: 'success' });
      // Re-fetch all data to update tables correctly
      const subjectsRes = await backendAPI.get('/subjects');
      setSubjects(subjectsRes.data);
      const classesRes = await backendAPI.get('/classes');
      setAllSchoolClasses(classesRes.data);
      try {
        const sectionsRes = await backendAPI.get('/classes/sections');
        setPredefinedSections(sectionsRes.data);
      } catch (sectionsErr) {
        console.warn('Failed to refetch predefined sections:', sectionsErr);
      }

      setSubjectToDeleteId(null); // Clear the ID after deletion
      setSubjectToDeleteName('');
    } catch (err) {
      setAlert({ message: err.response?.data?.message || err.message || currentContent.alertDeleteError, type: 'error' });
    }
    setLoading(false);
  };

  // Edit subject (open modal)
  const handleEditSubject = (subject) => {
    setEditingSubject(subject);
    const { grade, sections } = parseFullClassName(subject.className); // Parse existing className
    setNewSubject({
      name: subject.name,
      selectedGrade: grade,
      selectedSections: sections, // Set as array
      teachers: subject.teachers.length > 0 ? subject.teachers : [{ empId: '', name: '' }],
      maxMarks: subject.maxMarks || 100,
      passingMarks: subject.passingMarks || 35,
      category: subject.category || ''
    });
    setShowAddForm(true);
    setAlert({ message: '', type: '' });
  };

  // Update subject (backend)
  const handleUpdateSubject = async () => {
    const { name, selectedGrade, selectedSections, teachers, maxMarks, passingMarks, category } = newSubject;

    if (!name || !selectedGrade || selectedSections.length === 0) {
      setAlert({ message: 'Subject Name, Class, and at least one Section are required.', type: 'error' });
      return;
    }
    const validTeachers = teachers.filter(t => t.empId && t.name);
    if (validTeachers.length === 0) {
      setAlert({ message: 'At least one teacher (with Employee ID and Name) is required for the subject.', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const fullClassName = constructFullClassName(selectedGrade, selectedSections);
      const payload = {
        name,
        className: fullClassName, // Send the combined class name(s)
        teachers: validTeachers,
        maxMarks,
        passingMarks,
        category,
        admin_id: user?.profile?._id || user?.profile?.userId || user?.profile?.user_id || ''
      };
      await backendAPI.put(`/subjects/${editingSubject._id}`, payload);
      setAlert({ message: currentContent.alertUpdateSuccess, type: 'success' });
      resetForm();
      // Re-fetch all data to update tables correctly
      const subjectsRes = await backendAPI.get('/subjects');
      setSubjects(subjectsRes.data);
      const classesRes = await backendAPI.get('/classes');
      setAllSchoolClasses(classesRes.data);
      try {
        const sectionsRes = await backendAPI.get('/classes/sections');
        setPredefinedSections(sectionsRes.data);
      } catch (sectionsErr) {
        console.warn('Failed to refetch predefined sections:', sectionsErr);
      }

    } catch (err) {
      setAlert({ message: err.response?.data?.message || err.message || currentContent.alertUpdateError, type: 'error' });
    }
    setLoading(false);
  };

  // Handle section selection/deselection for MODAL
  const handleSectionToggle = (section) => {
    setNewSubject(prev => {
      const currentSections = prev.selectedSections;
      if (currentSections.includes(section)) {
        return {
          ...prev,
          selectedSections: currentSections.filter(s => s !== section)
        };
      } else {
        return {
          ...prev,
          selectedSections: [...currentSections, section].sort() // Keep sorted
        };
      }
    });
  };

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header */}
      <div className="flex items-center mb-8 pb-4 border-b border-gray-200">
        <BookText className="mr-4 text-indigo-600" size={36} />
        <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight">{currentContent.subjectManagement}</h1>
      </div>

      {/* Alert Message */}
      {alert.message && (
        <div className={`flex items-center justify-between p-4 mb-6 rounded-lg shadow-md ${
          alert.type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' :
            alert.type === 'error' ? 'bg-red-100 text-red-800 border border-red-200' :
              'bg-blue-100 text-blue-800 border border-blue-200'
        }`} role="alert">
          <div className="flex items-center">
            {alert.type === 'success' && <CheckCircle className="mr-3" size={20} />}
            {alert.type === 'error' && <Info className="mr-3" size={20} />}
            <span className="text-sm font-medium">{alert.message}</span>
          </div>
          <button
            onClick={() => setAlert({ message: '', type: '' })}
            className={`p-1 rounded-full transition-colors ${
              alert.type === 'success' ? 'hover:bg-green-200' :
                alert.type === 'error' ? 'hover:bg-red-200' :
                  'hover:bg-blue-200'
            }`}
            aria-label="Dismiss alert"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Class Selection, Section Selection, and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-6 items-center">
        {/* Class Selector for main page view */}
        <div className="relative w-full md:w-auto">
          <select
            className="block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(e.target.value);
              setSelectedSectionMainPage('');
              setSearchTerm('');
              setAlert({ message: '', type: '' });
            }}
          >
            {classOptions.map(cls => (
              <option key={cls} value={cls}>{isEnglish ? cls : (cls === content.en.allClasses ? content.te.allClasses : cls)}</option>
            ))}
          </select>
          <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
        </div>

        {/* New: Section Selector for main page view */}
        <div className="relative w-full md:w-auto">
          <select
            className="block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
            value={selectedSectionMainPage}
            onChange={(e) => {
              setSelectedSectionMainPage(e.target.value);
              setSearchTerm(''); // Clear search when section changes
              setAlert({ message: '', type: '' }); // Clear alert
            }}
            disabled={!selectedClass || selectedClass === 'All Classes' || getSectionsForGrade(selectedClass).length === 0}
          >
            <option value="">{currentContent.allSections}</option>
            {getSectionsForGrade(selectedClass).map(section => (
              <option key={section} value={section}>{section}</option>
            ))}
          </select>
          <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
        </div>

        {/* Search Input */}
        <div className="relative flex-grow w-full md:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder={isEnglish
              ? `Search subjects${selectedClass !== content.en.allClasses ? ` for ${selectedClass}` : ''}${selectedSectionMainPage ? ` ${selectedSectionMainPage}` : ''}...`
              : `విషయాలను శోధించండి${selectedClass !== content.en.allClasses ? ` ${selectedClass} కోసం` : ''}${selectedSectionMainPage ? ` ${selectedSectionMainPage}` : ''}...`}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Add Subject Button */}
        <button
          onClick={() => {
            resetForm();
            const defaultGrade = selectedClass === content.en.allClasses ? content.en.allClasses : selectedClass;
            setNewSubject(prev => ({ ...prev, selectedGrade: defaultGrade }));
            setShowAddForm(true);
            setAlert({ message: '', type: '' });
          }}
          className="w-full md:w-auto flex items-center justify-center px-6 py-2.5 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50 transition transform hover:-translate-y-0.5"
        >
          <PlusCircle className="mr-2" size={20} /> {currentContent.addSubject}
        </button>
      </div>

      {/* Add/Edit Subject Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-lg md:max-w-xl shadow-2xl border border-gray-100 transition-all duration-300 ease-in-out transform scale-100 opacity-100">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingSubject ? currentContent.editSubject : currentContent.addNewSubject}
              </h2>
              <button
                onClick={() => { setShowAddForm(false); setAlert({ message: '', type: '' }); }}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); editingSubject ? handleUpdateSubject() : handleAddSubject(); }}>
              <div className="space-y-5">
                {/* Select Class Dropdown */}
                <div>
                  <label htmlFor="selectClass" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.selectClass} <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <select
                      id="selectClass"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
                      value={newSubject.selectedGrade}
                      onChange={(e) => setNewSubject(prev => ({ ...prev, selectedGrade: e.target.value, selectedSections: [] }))} // Clear sections when class changes
                      required
                    >
                      <option value="" disabled>{currentContent.selectClass}</option>
                      {classOptions.map(cls => (
                        <option key={cls} value={cls}>{isEnglish ? cls : (cls === content.en.allClasses ? content.te.allClasses : cls)}</option>
                      ))}
                    </select>
                    <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>

                {/* Select Section Multi-Dropdown (for modal) */}
                <div className="relative" ref={sectionDropdownRef}>
                  <label htmlFor="selectSection" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.selectSection} <span className="text-red-500">*</span></label>
                  <div
                    className={`flex flex-wrap items-center w-full px-4 py-2.5 rounded-lg border ${
                      newSubject.selectedGrade ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                    } shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-colors cursor-pointer min-h-[44px]`}
                    onClick={() => newSubject.selectedGrade && setIsSectionDropdownOpen(!isSectionDropdownOpen)}
                  >
                    {newSubject.selectedSections.length > 0 ? (
                      newSubject.selectedSections.map(section => (
                        <span key={section} className="flex items-center bg-indigo-100 text-indigo-800 text-sm font-medium px-2.5 py-1 rounded-full mr-2 mb-1">
                          {section}
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleSectionToggle(section); }}
                            className="ml-1 -mr-0.5 w-4 h-4 inline-flex items-center justify-center rounded-full text-indigo-500 hover:bg-indigo-200"
                            aria-label={`Remove ${section}`}
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-400 text-base">
                        {newSubject.selectedGrade ? currentContent.selectSectionPlaceholder : currentContent.selectClassFirst}
                      </span>
                    )}
                    <ChevronDown className={`ml-auto text-gray-400 transition-transform ${isSectionDropdownOpen ? 'rotate-180' : ''}`} size={20} />
                  </div>

                  {isSectionDropdownOpen && newSubject.selectedGrade && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                      {getSectionsForGrade(newSubject.selectedGrade).length > 0 ? (
                        getSectionsForGrade(newSubject.selectedGrade).map(section => (
                          <div
                            key={section}
                            className={`flex items-center px-4 py-2 cursor-pointer hover:bg-indigo-50 ${
                              newSubject.selectedSections.includes(section) ? 'bg-indigo-100 font-semibold' : ''
                            }`}
                            onClick={() => handleSectionToggle(section)}
                          >
                            <input
                              type="checkbox"
                              checked={newSubject.selectedSections.includes(section)}
                              readOnly
                              className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                            />
                            {section}
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-2 text-gray-500 italic">{currentContent.noSectionsAvailable}</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Subject Name */}
                <div>
                  <label htmlFor="subjectName" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.subjectName} <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    id="subjectName"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                    value={newSubject.name}
                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                    placeholder={isEnglish ? 'Enter subject name' : 'విషయాన్ని నమోదు చేయండి'}
                    required
                  />
                </div>

                {/* Teachers */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{currentContent.teachers} <span className="text-red-500">*</span></label>
                  {newSubject.teachers.map((teacher, index) => (
                    <div key={index} className="flex gap-2 mb-3 items-center relative">
                      <input
                        type="text"
                        className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                        value={teacher.empId}
                        onChange={async (e) => {
                          handleTeacherChange(index, 'empId', e.target.value);
                          // Debounce API call for teacher suggestions
                          if (teacherTimeout.current) clearTimeout(teacherTimeout.current);
                          const value = e.target.value;
                          if (value.length < 2) {
                            setTeacherSuggestions([]);
                            return;
                          }
                          setTeacherLoading(true);
                          teacherTimeout.current = setTimeout(async () => {
                            try {
                              const res = await teacherAPI.searchTeachers(value); // Assuming this API works
                              setTeacherSuggestions(res.data);
                            } catch {
                              setTeacherSuggestions([]);
                            }
                            setTeacherLoading(false);
                          }, 300);
                        }}
                        onBlur={() => setTimeout(() => setTeacherSuggestions([]), 200)}
                        placeholder={currentContent.employeeId}
                      />
                      {teacherLoading && <div className="absolute left-0 top-full text-xs text-gray-400 bg-white px-2 py-1 rounded shadow">Loading...</div>}
                      {teacherSuggestions.length > 0 && (
                        <div className="absolute left-0 top-full z-10 bg-white border border-gray-200 rounded shadow-md mt-1 w-full max-h-40 overflow-y-auto">
                          {teacherSuggestions.map((t) => (
                            <div
                              key={t.user_id}
                              className="px-3 py-2 hover:bg-indigo-100 cursor-pointer text-sm"
                              onMouseDown={() => { // Use onMouseDown to prevent blur before click
                                handleTeacherChange(index, 'empId', t.user_id);
                                handleTeacherChange(index, 'name', t.full_name);
                                setTeacherSuggestions([]);
                              }}
                            >
                              <span className="font-medium">{t.user_id}</span> - {t.full_name}
                            </div>
                          ))}
                        </div>
                      )}
                      <input
                        type="text"
                        className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                        value={teacher.name}
                        onChange={(e) => handleTeacherChange(index, 'name', e.target.value)}
                        placeholder={currentContent.teacherName}
                      />
                      {newSubject.teachers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTeacherField(index)}
                          className="p-2 text-red-600 hover:text-red-800 rounded-full hover:bg-red-100 transition-colors"
                          title="Remove Teacher"
                        >
                          <X size={20} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addTeacherField}
                    className="mt-1 flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
                  >
                    <PlusCircle size={18} /> {currentContent.addAnotherTeacher}
                  </button>
                </div>

                {/* Buttons */}
                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => { setShowAddForm(false); setAlert({ message: '', type: '' }); }}
                    className="flex items-center px-5 py-2.5 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-300 focus:ring-opacity-50 transition-colors"
                  >
                    <X className="mr-2" size={20} />
                    {currentContent.cancel}
                  </button>
                  <button
                    type="submit"
                    className="flex items-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={loading} // Disable if overall form is loading/submitting
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {editingSubject ? currentContent.saving : currentContent.adding}
                      </>
                    ) : (
                      <>
                        <Save className="mr-2" size={20} />
                        {editingSubject ? currentContent.saveChanges : currentContent.addSubjectBtn}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subjects Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.subject}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.classSection}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.teachersHeader}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.actions}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {filteredSubjects.length > 0 ? (
              filteredSubjects.map(subject => (
                <tr key={subject._id} className="transition-colors duration-200 hover:bg-indigo-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                    {subject.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {subject.className} {/* Display the combined class name */}
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {subject.teachers.length > 0 ? (
                        subject.teachers.map((teacher, index) => (
                          <div key={index} className="flex items-center text-sm text-gray-700">
                            <User size={16} className="mr-1.5 text-gray-500" />
                            <span className="font-medium">{teacher.name}</span>
                            <span className="text-gray-500 ml-1">({teacher.empId})</span>
                          </div>
                        ))
                      ) : (
                        <span className="text-gray-500 text-sm italic">{currentContent.noTeachersAssigned}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditSubject(subject)}
                        className="p-2.5 rounded-full text-indigo-600 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                        title="Edit Subject"
                      >
                        <Pencil size={20} />
                      </button>
                      <button
                        onClick={() => handleDeleteConfirmation(subject._id, subject.name)}
                        className="p-2.5 rounded-full text-red-600 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                        title="Delete Subject"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="px-6 py-6 text-center text-gray-500">
                  {currentContent.noSubjectsFound(selectedClass)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Custom Confirmation Modal */}
      {showConfirmModal && (
        <CustomConfirmModal
          message={currentContent.confirmDelete(subjectToDeleteName)}
          onConfirm={handleDeleteSubject}
          onCancel={() => { setShowConfirmModal(false); setSubjectToDeleteId(null); setSubjectToDeleteName(''); }}
        />
      )}
    </div>
  );
};

export default SubjectModule;