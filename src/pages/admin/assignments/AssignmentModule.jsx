// AssignmentModule.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Eye,
  Pencil,
  Trash2,
  PlusCircle,
  X,
  ClipboardList,
  Tag,
  Calendar,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  UserCheck,
  ListTodo
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the language context

import CreateAssignment from './CreateAssignment';
import ViewSubmissions from './ViewSubmissions';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// Language Content object for translations
const content = {
  en: {
    assignmentManagement: 'Assignment Management',
    viewSubmissions: 'View Submissions',
    createNewAssignment: 'Create New Assignment',
    editAssignment: 'Edit Assignment',
    title: 'Title',
    class: 'Class',
    section: 'Section',
    subject: 'Subject',
    dueDate: 'Due Date',
    description: 'Description',
    selectClass: 'Select Class',
    selectSection: 'Select Section',
    selectSubject: 'Select Subject',
    assignmentTitle: 'Assignment Title',
    assignmentTitlePlaceholder: 'e.g., Algebra Homework',
    descriptionPlaceholder: 'Provide a brief description of the assignment...',
    formValidation: {
      allFieldsRequired: 'Please fill in all required fields (Title, Class, Section, Subject, Due Date).',
    },
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    successMessage: {
      update: 'Assignment updated successfully!',
      delete: 'Assignment deleted successfully!',
      fetchSubjects: 'Failed to fetch subjects.',
      fetchClasses: 'Failed to fetch classes.',
      fetchStudents: 'Failed to fetch students.',
      fetchAssignments: 'Failed to fetch assignments or submissions.',
      fetchSubmissions: 'Failed to fetch submissions.',
      create: 'Assignment created successfully!',
    },
    errorMessage: {
      update: 'Failed to update assignment.',
      delete: 'Failed to delete assignment.',
      create: 'Failed to create assignment.',
    },
    tableHeaders: {
      title: 'Title',
      class: 'Class',
      section: 'Section',
      subject: 'Subject',
      dueDate: 'Due Date',
      submissions: 'Submissions',
      actions: 'Actions',
    },
    filterByClass: 'Filter by Class:',
    filterBySection: 'Filter by Section:',
    all: 'All',
    totalAssignments: 'Total Assignments',
    totalPendingSubmissions: 'Total Pending Submissions',
    totalLateSubmissions: 'Total Late Submissions',
    pendingTotalStudents: 'Pending / Total Students',
    noAssignmentsFound: 'No assignments found matching your criteria.',
    viewDetails: 'View Details',
    editAssignmentButton: 'Edit Assignment',
    deleteAssignmentButton: 'Delete Assignment',
    confirmDelete: 'Are you sure you want to delete this assignment?',
    assignmentDetails: 'Assignment Details',
    noDescription: 'No description provided.',
    submissionStatistics: 'Submission Statistics',
    totalSubmissions: 'Total Submissions',
    pending: 'Pending',
    late: 'Late',
    close: 'Close',
    noSubmissionsYet: 'No Submissions',
  },
  te: {
    assignmentManagement: 'అసైన్‌మెంట్ నిర్వహణ',
    viewSubmissions: 'సమర్పణలను చూడండి',
    createNewAssignment: 'కొత్త అసైన్‌మెంట్‌ను సృష్టించండి',
    editAssignment: 'అసైన్‌మెంట్‌ను సవరించండి',
    title: 'శీర్షిక',
    class: 'తరగతి',
    section: 'విభాగం',
    subject: 'సబ్జెక్టు',
    dueDate: 'గడువు తేదీ',
    description: 'వివరణ',
    selectClass: 'తరగతిని ఎంచుకోండి',
    selectSection: 'విభాగాన్ని ఎంచుకోండి',
    selectSubject: 'విషయాన్ని ఎంచుకోండి',
    assignmentTitle: 'అసైన్‌మెంట్ శీర్షిక',
    assignmentTitlePlaceholder: 'ఉదాహరణకు, బీజగణితం హోంవర్క్',
    descriptionPlaceholder: 'అసైన్‌మెంట్ గురించి ఒక చిన్న వివరణ ఇవ్వండి...',
    formValidation: {
      allFieldsRequired: 'దయచేసి అవసరమైన అన్ని ఖాళీలను పూరించండి (శీర్షిక, తరగతి, విభాగం, సబ్జెక్టు, గడువు తేదీ).',
    },
    saveChanges: 'మార్పులను సేవ్ చేయండి',
    cancel: 'రద్దు చేయండి',
    successMessage: {
      update: 'అసైన్‌మెంట్ విజయవంతంగా నవీకరించబడింది!',
      delete: 'అసైన్‌మెంట్ విజయవంతంగా తొలగించబడింది!',
      fetchSubjects: 'విషయాలను పొందడం విఫలమైంది.',
      fetchClasses: 'తరగతులను పొందడం విఫలమైంది.',
      fetchStudents: 'విద్యార్థులను పొందడం విఫలమైంది.',
      fetchAssignments: 'అసైన్‌మెంట్‌లు లేదా సమర్పణలను పొందడం విఫలమైంది.',
      fetchSubmissions: 'సమర్పణలను పొందడం విఫలమైంది.',
      create: 'అసైన్‌మెంట్ విజయవంతంగా సృష్టించబడింది!',
    },
    errorMessage: {
      update: 'అసైన్‌మెంట్‌ను నవీకరించడం విఫలమైంది.',
      delete: 'అసైన్‌మెంట్‌ను తొలగించడం విఫలమైంది.',
      create: 'అసైన్‌మెంట్‌ను సృష్టించడం విఫలమైంది.',
    },
    tableHeaders: {
      title: 'శీర్షిక',
      class: 'తరగతి',
      section: 'విభాగం',
      subject: 'సబ్జెక్టు',
      dueDate: 'గడువు తేదీ',
      submissions: 'సమర్పణలు',
      actions: 'చర్యలు',
    },
    filterByClass: 'తరగతిని బట్టి వడపోత:',
    filterBySection: 'విభాగాన్ని బట్టి వడపోత:',
    all: 'అన్నీ',
    totalAssignments: 'మొత్తం అసైన్‌మెంట్‌లు',
    totalPendingSubmissions: 'మొత్తం పెండింగ్ సమర్పణలు',
    totalLateSubmissions: 'మొత్తం ఆలస్య సమర్పణలు',
    pendingTotalStudents: 'పెండింగ్ / మొత్తం విద్యార్థులు',
    noAssignmentsFound: 'మీ ప్రమాణాలకు సరిపోయే అసైన్‌మెంట్‌లు కనుగొనబడలేదు.',
    viewDetails: 'వివరాలను చూడండి',
    editAssignmentButton: 'అసైన్‌మెంట్‌ను సవరించండి',
    deleteAssignmentButton: 'అసైన్‌మెంట్‌ను తొలగించండి',
    confirmDelete: 'మీరు ఈ అసైన్‌మెంట్‌ను నిజంగా తొలగించాలనుకుంటున్నారా?',
    assignmentDetails: 'అసైన్‌మెంట్ వివరాలు',
    noDescription: 'వివరణ అందించబడలేదు.',
    submissionStatistics: 'సమర్పణల గణాంకాలు',
    totalSubmissions: 'మొత్తం సమర్పణలు',
    pending: 'పెండింగ్',
    late: 'ఆలస్యం',
    close: 'మూసివేయి',
    noSubmissionsYet: 'సమర్పణలు లేవు',
  },
};

const EditAssignment = ({
  showEditForm,
  setShowEditForm,
  setAlert,
  assignmentToEdit,
  setAssignmentToEdit,
  assignments,
  setAssignments,
  allAvailableClasses,
  allAvailableSections,
  allAvailableSubjects
}) => {
  const { isEnglish } = useLanguage();
  const currentContent = isEnglish ? content.en : content.te;

  const { user } = useAuth();
  const [editedAssignment, setEditedAssignment] = useState(assignmentToEdit);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEditedAssignment(assignmentToEdit);
  }, [assignmentToEdit]);

  // Filter out duplicate classes
  const uniqueClasses = useMemo(() => {
    if (!allAvailableClasses) return [];
    const seen = new Set();
    return allAvailableClasses.filter(cls => {
      const key = cls._id || cls;
      const displayName = cls.class_name || cls;
      const uniqueKey = `${key}-${displayName}`;
      if (seen.has(uniqueKey)) {
        return false;
      }
      seen.add(uniqueKey);
      return true;
    });
  }, [allAvailableClasses]);

  // Filter out duplicate sections
  const uniqueSections = useMemo(() => {
    if (!allAvailableSections) return [];
    return [...new Set(allAvailableSections)];
  }, [allAvailableSections]);

  // Filter out duplicate subjects
  const uniqueSubjects = useMemo(() => {
    if (!allAvailableSubjects) return [];
    const seen = new Set();
    return allAvailableSubjects.filter(subj => {
      const key = subj._id || subj;
      const displayName = subj.name || subj;
      const uniqueKey = `${key}-${displayName}`;
      if (seen.has(uniqueKey)) {
        return false;
      }
      seen.add(uniqueKey);
      return true;
    });
  }, [allAvailableSubjects]);


  if (!showEditForm || !editedAssignment) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedAssignment({ ...editedAssignment, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editedAssignment.title || !editedAssignment.class || !editedAssignment.section || !editedAssignment.subject || !editedAssignment.dueDate) {
      setAlert({ message: currentContent.formValidation.allFieldsRequired, type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const payload = {
        title: editedAssignment.title,
        class: editedAssignment.class,
        section: editedAssignment.section,
        subject: editedAssignment.subject,
        dueDate: editedAssignment.dueDate,
        description: editedAssignment.description,
        admin_id: user?.profile?._id || user?.profile?.userId || user?.profile?.user_id || '',
      };
      const token = JSON.parse(localStorage.getItem('authToken'));
      const res = await axios.put(`${API_BASE_URL}/api/assignments/${editedAssignment._id}`, payload, {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json',
        },
      });
      setAssignments(assignments.map(assign => assign._id === editedAssignment._id ? res.data : assign));
      setAlert({ message: currentContent.successMessage.update, type: 'success' });
      setShowEditForm(false);
      setAssignmentToEdit(null);
    } catch (err) {
      setAlert({ message: err.message || currentContent.errorMessage.update, type: 'error' });
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b p-4">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Pencil size={24} className="text-indigo-600" /> {currentContent.editAssignment}
          </h2>
          <button
            onClick={() => { setShowEditForm(false); setAssignmentToEdit(null); setAlert({ message: '', type: '' }); }}
            className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Title */}
          <div>
            <label htmlFor="edit-title" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.assignmentTitle} <span className="text-red-500">*</span></label>
            <input
              type="text"
              id="edit-title"
              name="title"
              value={editedAssignment.title}
              onChange={handleInputChange}
              className="mt-1 block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
              placeholder={currentContent.assignmentTitlePlaceholder}
              required
            />
          </div>

          {/* Class */}
          <div>
            <label htmlFor="edit-class" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.class} <span className="text-red-500">*</span></label>
            <select
              id="edit-class"
              name="class"
              value={typeof editedAssignment.class === 'object' ? editedAssignment.class._id : editedAssignment.class}
              onChange={handleInputChange}
              className="mt-1 block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
              required
            >
              <option value="">{currentContent.selectClass}</option>
              {uniqueClasses.map(cls => (
                <option key={cls._id || cls} value={cls._id || cls}>{cls.class_name || cls}</option>
              ))}
            </select>
          </div>

          {/* Section */}
          <div>
            <label htmlFor="edit-section" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.section} <span className="text-red-500">*</span></label>
            <select
              id="edit-section"
              name="section"
              value={editedAssignment.section}
              onChange={handleInputChange}
              className="mt-1 block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
              required
            >
              <option value="">{currentContent.selectSection}</option>
              {uniqueSections.map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div>
            <label htmlFor="edit-subject" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.subject} <span className="text-red-500">*</span></label>
            <select
              id="edit-subject"
              name="subject"
              value={editedAssignment.subject?._id || editedAssignment.subject}
              onChange={handleInputChange}
              className="mt-1 block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
              required
            >
              <option value="">{currentContent.selectSubject}</option>
              {uniqueSubjects && uniqueSubjects.map(subj => (
                <option key={subj._id || subj} value={subj._id || subj}>{subj.name || subj}</option>
              ))}
            </select>
          </div>

          {/* Due Date */}
          <div className="sm:col-span-2">
            <label htmlFor="edit-dueDate" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.dueDate} <span className="text-red-500">*</span></label>
            <input
              type="date"
              id="edit-dueDate"
              name="dueDate"
              value={editedAssignment.dueDate ? editedAssignment.dueDate.split('T')[0] : ''}
              onChange={handleInputChange}
              className="mt-1 block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 transition-colors"
              required
            />
          </div>

          {/* Description */}
          <div className="sm:col-span-2">
            <label htmlFor="edit-description" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.description}</label>
            <textarea
              id="edit-description"
              name="description"
              value={editedAssignment.description}
              onChange={handleInputChange}
              className="mt-1 block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
              rows="3"
              placeholder={currentContent.descriptionPlaceholder}
            ></textarea>
          </div>

          <div className="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => { setShowEditForm(false); setAssignmentToEdit(null); setAlert({ message: '', type: '' }); }}
              className="flex items-center px-5 py-2.5 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-300 focus:ring-opacity-50 transition-colors"
            >
              <X className="mr-2" size={20} />
              {currentContent.cancel}
            </button>
            <button
              type="submit"
              className="flex items-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50 transition-colors"
            >
              <Pencil className="mr-2" size={20} />
              {currentContent.saveChanges}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


const SECTION_OPTIONS = ['A', 'B', 'C', 'D', 'E', 'F'];

const AssignmentModule = () => {
  const { isEnglish } = useLanguage();
  const currentContent = isEnglish ? content.en : content.te;

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showViewSubmissionsPage, setShowViewSubmissionsPage] = useState(false);
  const [selectedClassFilter, setSelectedClassFilter] = useState('All');
  const [alert, setAlert] = useState({ message: '', type: '' });
  const [allAvailableClasses, setAllAvailableClasses] = useState([]);
  const [allAvailableSections, setAllAvailableSections] = useState(SECTION_OPTIONS);
  const [allAvailableSubjects, setAllAvailableSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const { user } = useAuth();


  // Fetch subjects
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        const res = await axios.get(`${API_BASE_URL}/api/subjects`, {
          headers: {
            Authorization: token ? `Bearer ${token}` : '',
          }
        });
        setAllAvailableSubjects(res.data);
      } catch (err) {
        setAlert({ message: currentContent.successMessage.fetchSubjects, type: 'error' });
      }
    };
    fetchSubjects();
  }, []);

  // Fetch classes
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        const res = await axios.get(`${API_BASE_URL}/api/classes`, {
          headers: {
            Authorization: token ? `Bearer ${token}` : '',
          }
        });
        setAllAvailableClasses(res.data);
      } catch (err) {
        setAlert({ message: currentContent.successMessage.fetchClasses, type: 'error' });
      }
    };
    fetchClasses();
  }, []);

  // Fetch students from backend
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        const res = await axios.get(`${API_BASE_URL}/api/students/`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        setStudents(res.data);
      } catch (err) {
        setAlert({ message: currentContent.successMessage.fetchStudents, type: 'error' });
      }
    };
    fetchStudents();
  }, []);

  // Add a helper to get the auth headers
  const getAuthHeaders = () => {
    const token = JSON.parse(localStorage.getItem('authToken'))
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json',
      },
    };
  };

  // Fetch assignments and their submission counts from backend
  useEffect(() => {
    const fetchAssignmentsWithSubmissionCounts = async () => {
      setLoading(true);
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        // Fetch all assignments
        const assignmentsRes = await axios.get(`${API_BASE_URL}/api/assignments`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        const assignmentsData = assignmentsRes.data;

        // Fetch submissions for each assignment and count them
        const assignmentsWithCounts = await Promise.all(
          assignmentsData.map(async (assignment) => {
            try {
              const submissionsRes = await axios.get(`${API_BASE_URL}/api/assignment-submissions/${assignment._id}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
              });
              const submissions = submissionsRes.data;
              return {
                ...assignment,
                submissionsCount: submissions.length,
                pendingCount: submissions.filter(s => s.status === "Pending").length,
                submittedCount: submissions.filter(s => s.status !== "Pending").length
              };
            } catch (err) {
              return {
                ...assignment,
                submissionsCount: 0,
                pendingCount: 0
              };
            }
          })
        );

        setAssignments(assignmentsWithCounts);
      } catch (err) {
        setAlert({ message: currentContent.successMessage.fetchAssignments, type: 'error' });
      }
      setLoading(false);
    };
    fetchAssignmentsWithSubmissionCounts();
  }, []);

  // Fetch submissions for selected assignment (for view modal)
  const fetchSubmissionsForAssignment = async (assignmentId) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/assignment-submissions/${assignmentId}`, getAuthHeaders());
      setSubmissions(res.data);
    } catch (err) {
      setAlert({ message: currentContent.successMessage.fetchSubmissions, type: 'error' });
    }
  };

  // CRUD Handlers
  const handleCreateAssignment = async (assignmentData) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/api/assignments/`, assignmentData, getAuthHeaders());
      setAssignments(prev => [...prev, res.data]);
      setAlert({ message: currentContent.successMessage.create, type: 'success' });
    } catch (err) {
      setAlert({ message: err.message || currentContent.errorMessage.create, type: 'error' });
    }
  };

  const handleEditAssignment = (assignment) => {
    setEditingAssignment(assignment);
    setShowEditForm(true);
    setAlert({ message: '', type: '' });
  };

  const handleUpdateAssignment = async (id, updatedData) => {
    try {
      const res = await axios.put(`${API_BASE_URL}/api/assignments/${id}`, updatedData, getAuthHeaders());
      setAssignments(prev => prev.map(a => a._id === id ? res.data : a));
      setAlert({ message: currentContent.successMessage.update, type: 'success' });
      setShowEditForm(false);
      setEditingAssignment(null);
    } catch (err) {
      setAlert({ message: err.message || currentContent.errorMessage.update, type: 'error' });
    }
  };

  const deleteAssignment = async (id) => {
    if (window.confirm(currentContent.confirmDelete)) {
      try {
        await axios.delete(`${API_BASE_URL}/api/assignments/${id}`, getAuthHeaders());
        setAssignments(prev => prev.filter(a => a._id !== id));
        setAlert({ message: currentContent.successMessage.delete, type: 'success' });
      } catch (err) {
        setAlert({ message: err.message || currentContent.errorMessage.delete, type: 'error' });
      }
    }
  };

  // Filtering logic
  const filteredAssignments = selectedClassFilter === 'All'
    ? assignments
    : assignments.filter(a => a.class?.class_name === selectedClassFilter);

  // For view modal, fetch submissions when assignment is selected
  useEffect(() => {
    if (selectedAssignment) {
      fetchSubmissionsForAssignment(selectedAssignment._id);
    }
  }, [selectedAssignment]);

  // Calculate initial assignments with accurate submission counts and dynamic status
  const initialAssignmentsWithCounts = useMemo(() => {
    return assignments.map(assignment => {
      const submissionsForThisAssignment = submissions.filter(
        submission => submission.assignment_id === assignment._id
      );
      const totalActualSubmissions = submissionsForThisAssignment.length;
      const pendingActualSubmissions = submissionsForThisAssignment.filter(s => s.status === "Pending").length;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const assignmentDueDate = new Date(assignment.dueDate);
      assignmentDueDate.setHours(0, 0, 0, 0);

      let displayStatus = "Upcoming";

      if (assignmentDueDate < today) {
        if (totalActualSubmissions === 0) {
          displayStatus = "Late";
        } else if (pendingActualSubmissions > 0) {
          displayStatus = "Late";
        } else {
          const anyLateIndividualSubmissions = submissionsForThisAssignment.some(s => {
            const submittedDate = new Date(s.submitted_date);
            submittedDate.setHours(0, 0, 0, 0);
            return submittedDate > assignmentDueDate;
          });
          displayStatus = anyLateIndividualSubmissions ? "Late" : "Completed";
        }
      } else if (assignmentDueDate >= today) {
        if (totalActualSubmissions === 0) {
          displayStatus = "Pending";
        } else if (pendingActualSubmissions > 0) {
          displayStatus = "Pending";
        } else {
          displayStatus = "Completed";
        }
      }

      return {
        ...assignment,
        submissions: totalActualSubmissions,
        status: displayStatus
      };
    });
  }, [assignments, submissions]);

  const [assignmentState, setAssignmentState] = useState(initialAssignmentsWithCounts);
  const [selectedAssignmentState, setSelectedAssignmentState] = useState(null);
  const [showCreateFormState, setShowCreateFormState] = useState(false);

  const [editingAssignmentState, setEditingAssignmentState] = useState(null);
  const [showEditFormState, setShowEditFormState] = useState(false);

  const [showViewSubmissionsPageState, setShowViewSubmissionsPageState] = useState(false);
  
  // FIX: Use 'All' as the initial state value for the filters, as this is the value used to check for all assignments.
  const [selectedClassFilterState, setSelectedClassFilterState] = useState('All');
  const [selectedSectionFilterState, setSelectedSectionFilterState] = useState('All');


  const [alertState, setAlertState] = useState({ message: '', type: '' });

  // Filter options for the dropdowns
  const uniqueClasses = useMemo(() => {
    const classes = assignments.map(a => a.class?.class_name).filter(Boolean);
    return ["All", ...new Set(classes)].sort();
  }, [assignments]);

  const uniqueSections = useMemo(() => {
    const sections = assignments.map(a => a.section).filter(Boolean);
    return ["All", ...new Set(sections)].sort();
  }, [assignments]);
  
  // FIX: The available options for filters should be derived from the fetched data, plus "All"
  const allAvailableClassesState = useMemo(() => {
    const classNames = allAvailableClasses.map(c => c.class_name).filter(Boolean);
    return ['All', ...new Set(classNames)];
  }, [allAvailableClasses]);
  
  const allAvailableSectionsState = ['All', ...SECTION_OPTIONS];


  const handleViewAssignment = (assignment) => {
    setSelectedAssignmentState(assignment);
  };

  const handleEditAssignmentState = (assignment) => {
    setEditingAssignmentState(assignment);
    setShowEditFormState(true);
    setAlertState({ message: '', type: '' });
  };

  const deleteAssignmentState = async (id) => {
    if (window.confirm(currentContent.confirmDelete)) {
      try {
        await axios.delete(`${API_BASE_URL}/api/assignments/${id}`, getAuthHeaders());
        setAssignments(prev => prev.filter(a => a._id !== id));
        setAlertState({ message: currentContent.successMessage.delete, type: 'success' });
      } catch (err) {
        setAlertState({ message: err.message || currentContent.errorMessage.delete, type: 'error' });
      }
    }
  };

  // FIX: This is the core logic. The filter state should be checked against the actual data values.
  const filteredAssignmentsState = assignments.filter(assignment => {
    const classMatch = selectedClassFilterState === 'All' || assignment.class?.class_name === selectedClassFilterState;
    const sectionMatch = selectedSectionFilterState === 'All' || assignment.section === selectedSectionFilterState;
    return classMatch && sectionMatch;
  });

  const submissionsForSelectedAssignment = selectedAssignmentState
    ? submissions.filter(s => s.assignment_id === selectedAssignmentState._id)
    : [];
  const totalSubmissions = submissionsForSelectedAssignment.length;
  const pendingSubmissions = submissionsForSelectedAssignment.filter(s => s.status === "Pending").length;

  const lateSubmissionsForModal = selectedAssignmentState
    ? submissionsForSelectedAssignment.filter(s => {
      const submittedDate = new Date(s.submitted_date);
      submittedDate.setHours(0, 0, 0, 0);
      const dueDate = new Date(selectedAssignmentState.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      return submittedDate > dueDate;
    }).length
    : 0;

  const getSubmissionsByClassFilter = (submissionsData, classFilter) => {
    if (classFilter === 'All') { // FIX: Use 'All' instead of `currentContent.all`
      return submissionsData;
    }
    const filteredAssignmentIds = assignments
      .filter(a => a.class?.class_name === classFilter)
      .map(a => a._id);
    return submissionsData.filter(s => filteredAssignmentIds.includes(s.assignment_id));
  };

  const filteredSubmissions = getSubmissionsByClassFilter(submissions, selectedClassFilterState);


  const totalPendingSubmissionsGlobal = filteredAssignmentsState.map((assignment) => {
    return assignment.submissionsCount === 0
      ? (0)
      : assignment.submissionsCount
  }).reduce((sum, count) => sum + count, 0);

  const totalLateSubmissionsGlobal = filteredSubmissions.filter(s => {
    const assignment = assignments.find(a => a._id === s.assignment_id);
    if (!assignment) return false;

    const submittedDate = new Date(s.submitted_date);
    submittedDate.setHours(0, 0, 0, 0);
    const dueDate = new Date(assignment.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    return submittedDate > dueDate;
  }).length;

  const totalStudentsForFilter = students.filter(student => {
    let className = student.class_id?.class_name || student.class_id || student.class;
    let section = student.section;
    const classMatch = selectedClassFilterState === 'All' || className === selectedClassFilterState;
    const sectionMatch = selectedSectionFilterState === 'All' || section === selectedSectionFilterState;
    return classMatch && sectionMatch;
  }).length;

  const handleBackToAssignments = (classFilterFromSubmissions = 'All') => { // FIX: Use 'All'
    setShowViewSubmissionsPageState(false);
    setSelectedClassFilterState(classFilterFromSubmissions);
  };


  if (showViewSubmissionsPageState) {
    return (
      <ViewSubmissions
        onBackToAssignmentModule={handleBackToAssignments}
        selectedClassFilter={selectedClassFilterState}
        allAvailableClasses={allAvailableClassesState}
      />
    );
  }

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-gray-200">
        <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight mb-4 md:mb-0 flex items-center gap-3">
          <ClipboardList size={36} className="text-purple-600" />
          {currentContent.assignmentManagement}
        </h1>
        <div className="flex gap-3">
          <button
            onClick={() => setShowViewSubmissionsPageState(true)}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition duration-200 shadow-md flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50 transform hover:-translate-y-0.5"
          >
            <ListTodo className="mr-2" size={20} />
            {currentContent.viewSubmissions}
          </button>
          <button
            onClick={() => { setShowCreateFormState(true); setAlertState({ message: '', type: '' }); }}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition duration-200 shadow-md flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50 transform hover:-translate-y-0.5"
          >
            <PlusCircle className="mr-2" size={20} />
            {currentContent.createNewAssignment}
          </button>
        </div>
      </div>

      {/* Alert Message */}
      {alertState.message && (
        <div className={`flex items-center justify-between p-4 mb-6 rounded-lg shadow-md ${alertState.type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' :
          alertState.type === 'error' ? 'bg-red-100 text-red-800 border border-red-200' :
            'bg-blue-100 text-blue-800 border border-blue-200'
          }`} role="alert">
          <div className="flex items-center">
            {alertState.type === 'success' && <CheckCircle className="mr-3" size={20} />}
            {alertState.type === 'error' && <Info className="mr-3" size={20} />}
            <span className="text-sm font-medium">{alertState.message}</span>
          </div>
          <button
            onClick={() => setAlertState({ message: '', type: '' })}
            className={`p-1 rounded-full transition-colors ${alertState.type === 'success' ? 'hover:bg-green-200' :
              alertState.type === 'error' ? 'hover:bg-red-200' :
                'hover:bg-blue-200'
              }`}
            aria-label="Dismiss alert"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Class Filter Dropdown and Stats Cards */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="col-span-1 md:col-span-1">
          <label htmlFor="classFilter" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.filterByClass}</label>
          <div className="relative">
            <select
              id="classFilter"
              value={selectedClassFilterState}
              onChange={(e) => setSelectedClassFilterState(e.target.value)}
              className="block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
            >
              {/* FIX: The value of the option should be the class_name from the data */}
              {allAvailableClassesState.map((cls) => (
                <option key={cls} value={cls}>{cls === 'All' ? currentContent.all : cls}</option>
              ))}
            </select>
            <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
          </div>
          {/* Section Filter Dropdown */}
          <label htmlFor="sectionFilter" className="block text-sm font-medium text-gray-700 mb-1 mt-4">{currentContent.filterBySection}</label>
          <div className="relative">
            <select
              id="sectionFilter"
              value={selectedSectionFilterState}
              onChange={(e) => setSelectedSectionFilterState(e.target.value)}
              className="block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
            >
              {/* FIX: The value of the option should be the section from the data */}
              {allAvailableSectionsState.map((sec) => (
                <option key={sec} value={sec}>{sec === 'All' ? currentContent.all : sec}</option>
              ))}
            </select>
            <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>

        <div className="col-span-1 md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200 flex flex-col justify-center items-center text-center">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">{currentContent.totalAssignments}</h3>
            <p className="text-3xl font-bold text-indigo-600">
              {filteredAssignmentsState.length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200 flex flex-col justify-center items-center text-center">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">{currentContent.totalPendingSubmissions}</h3>
            <p className="text-3xl font-bold text-yellow-600">
              {totalPendingSubmissionsGlobal} / {totalStudentsForFilter}
            </p>
            <span className="text-xs text-gray-500 mt-1">{currentContent.pendingTotalStudents}</span>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200 flex flex-col justify-center items-center text-center">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">{currentContent.totalLateSubmissions}</h3>
            <p className="text-3xl font-bold text-red-600">
              {totalLateSubmissionsGlobal}
            </p>
          </div>
        </div>
      </div>


      {/* Assignments Table */}
      <div className="rounded-xl border border-gray-200 shadow-lg overflow-hidden overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.tableHeaders.title}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.tableHeaders.class}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.tableHeaders.section}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.tableHeaders.subject}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.tableHeaders.dueDate}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.tableHeaders.submissions}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{currentContent.tableHeaders.actions}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {filteredAssignmentsState.length > 0 ? (
              filteredAssignmentsState.map((assignment) => (
                <tr key={assignment._id} className="transition-colors duration-200 hover:bg-indigo-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{assignment.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{assignment.class?.class_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{assignment.section}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{assignment.subject?.name || assignment.subject}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : ''}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {assignment.submissionsCount === 0
                      ? (currentContent.noSubmissionsYet)
                      : assignment.submissionsCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        className="p-2.5 rounded-full text-blue-600 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                        onClick={() => handleViewAssignment(assignment)}
                        title={currentContent.viewDetails}
                      >
                        <Eye size={20} />
                      </button>
                      <button
                        className="p-2.5 rounded-full text-indigo-600 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                        onClick={() => handleEditAssignmentState(assignment)}
                        title={currentContent.editAssignmentButton}
                      >
                        <Pencil size={20} />
                      </button>
                      <button
                        className="p-2.5 rounded-full text-red-600 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                        onClick={() => deleteAssignmentState(assignment._id)}
                        title={currentContent.deleteAssignmentButton}
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="px-6 py-6 text-center text-gray-500">
                  {currentContent.noAssignmentsFound}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create Assignment Form (Modal) - Now a separate component */}
      <CreateAssignment
        showCreateForm={showCreateFormState}
        setShowCreateForm={setShowCreateFormState}
        setAlert={setAlertState}
        assignments={assignments}
        setAssignments={setAssignments}
        allAvailableClasses={allAvailableClasses.filter(cls => cls.class_name)}
        allAvailableSections={allAvailableSectionsState.filter(sec => sec !== 'All')}
        allAvailableSubjects={allAvailableSubjects}
      />

      {/* Edit Assignment Form (Modal) */}
      <EditAssignment
        showEditForm={showEditFormState}
        setShowEditForm={setShowEditFormState}
        setAlert={setAlertState}
        assignmentToEdit={editingAssignmentState}
        setAssignmentToEdit={setEditingAssignmentState}
        assignments={assignments}
        setAssignments={setAssignments}
        allAvailableClasses={allAvailableClasses}
        allAvailableSections={allAvailableSectionsState.filter(sec => sec !== 'All')}
        allAvailableSubjects={allAvailableSubjects}
      />

      {/* View Assignment Modal */}
      {selectedAssignmentState && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b p-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <ClipboardList size={24} className="text-purple-600" /> {selectedAssignmentState.title}
              </h2>
              <button
                onClick={() => setSelectedAssignmentState(null)}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              {/* Assignment Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center gap-3">
                  <Users size={20} className="text-indigo-500" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-700">{currentContent.class}</h3>
                    <p className="text-base font-semibold text-gray-900">{selectedAssignmentState.class?.class_name}</p>
                  </div>
                </div>
                {/* Display Section in View Assignment Modal */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center gap-3">
                  <Tag size={20} className="text-purple-500" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-700">{currentContent.section}</h3>
                    <p className="text-base font-semibold text-gray-900">{selectedAssignmentState.section}</p>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center gap-3">
                  <Tag size={20} className="text-green-500" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-700">{currentContent.subject}</h3>
                    <p className="text-base font-semibold text-gray-900">{selectedAssignmentState.subject?.name || selectedAssignmentState.subject}</p>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center gap-3">
                  <Calendar size={20} className="text-orange-500" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-700">{currentContent.dueDate}</h3>
                    <p className="text-base font-semibold text-gray-900">{selectedAssignmentState.dueDate ? new Date(selectedAssignmentState.dueDate).toLocaleDateString() : ''}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6 bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-base font-medium text-gray-700 mb-2 flex items-center gap-2"><FileText size={20} className="text-blue-500" /> {currentContent.description}</h3>
                <p className="text-gray-800 leading-relaxed">{selectedAssignmentState.description || currentContent.noDescription}</p>
              </div>

              {/* Summary Stats for Submissions */}
              <h3 className="text-xl font-bold text-gray-800 mb-4">{currentContent.submissionStatistics}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-5 rounded-xl shadow-sm border border-blue-100 flex flex-col justify-center items-center text-center">
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">{currentContent.totalSubmissions}</h3>
                  <p className="text-3xl font-bold text-blue-600 flex items-center gap-1">
                    <UserCheck size={28} /> {totalSubmissions}
                  </p>
                </div>
                <div className="bg-yellow-50 p-5 rounded-xl shadow-sm border border-yellow-100 flex flex-col justify-center items-center text-center">
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">{currentContent.pending}</h3>
                  <p className="text-3xl font-bold text-yellow-600 flex items-center gap-1">
                    <Clock size={28} /> {pendingSubmissions}
                  </p>
                </div>
                <div className="bg-red-50 p-5 rounded-xl shadow-sm border border-red-100 flex flex-col justify-center items-center text-center">
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">{currentContent.late}</h3>
                  <p className="text-3xl font-bold text-red-600 flex items-center gap-1">
                    <AlertCircle size={28} /> {lateSubmissionsForModal}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end p-4 border-t border-gray-100">
              <button
                onClick={() => setSelectedAssignmentState(null)}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50"
              >
                {currentContent.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentModule;