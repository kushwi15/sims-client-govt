// CreateAssignment.jsx
import React, { useState, useMemo } from 'react';
import { PlusCircle, X, CheckCircle, Info } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the language context

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

// Language Content object for translations
const content = {
  en: {
    createNewAssignment: 'Create New Assignment',
    title: 'Title',
    class: 'Class',
    section: 'Section',
    subject: 'Subject',
    dueDate: 'Due Date',
    description: 'Description (Optional)',
    selectClass: 'Select Class',
    selectSection: 'Select Section',
    selectSubject: 'Select Subject',
    titlePlaceholder: 'e.g., Math Homework Chapter 5',
    descriptionPlaceholder: 'Provide a brief description of the assignment...',
    cancel: 'Cancel',
    create: 'Create',
    formValidation: {
      allFieldsRequired: 'Please fill in all required fields (Title, Class, Section, Subject, Due Date).',
    },
    successMessage: 'Assignment created successfully!',
    errorMessage: 'Failed to create assignment.',
  },
  te: {
    createNewAssignment: 'కొత్త అసైన్‌మెంట్‌ను సృష్టించండి',
    title: 'శీర్షిక',
    class: 'తరగతి',
    section: 'విభాగం',
    subject: 'సబ్జెక్టు',
    dueDate: 'గడువు తేదీ',
    description: 'వివరణ (ఐచ్ఛికం)',
    selectClass: 'తరగతిని ఎంచుకోండి',
    selectSection: 'విభాగాన్ని ఎంచుకోండి',
    selectSubject: 'విషయాన్ని ఎంచుకోండి',
    titlePlaceholder: 'ఉదాహరణకు, గణితం హోంవర్క్ అధ్యాయం 5',
    descriptionPlaceholder: 'అసైన్‌మెంట్ గురించి ఒక చిన్న వివరణ ఇవ్వండి...',
    cancel: 'రద్దు చేయండి',
    create: 'సృష్టించండి',
    formValidation: {
      allFieldsRequired: 'దయచేసి అవసరమైన అన్ని ఖాళీలను పూరించండి (శీర్షిక, తరగతి, విభాగం, సబ్జెక్టు, గడువు తేదీ).',
    },
    successMessage: 'అసైన్‌మెంట్ విజయవంతంగా సృష్టించబడింది!',
    errorMessage: 'అసైన్‌మెంట్‌ను సృష్టించడం విఫలమైంది.',
  },
};

const CreateAssignment = ({ showCreateForm, setShowCreateForm, setAlert, assignments, setAssignments, allAvailableClasses, allAvailableSections, allAvailableSubjects }) => {
  const { isEnglish } = useLanguage();
  const currentContent = isEnglish ? content.en : content.te;

  const [newAssignment, setNewAssignment] = useState({
    title: "",
    class: "",
    section: "",
    subject: "",
    dueDate: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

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

  // Filter out duplicate sections
  const uniqueSections = useMemo(() => {
    if (!allAvailableSections) return [];
    return [...new Set(allAvailableSections)];
  }, [allAvailableSections]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewAssignment({ ...newAssignment, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newAssignment.title || !newAssignment.class || !newAssignment.section || !newAssignment.subject || !newAssignment.dueDate) {
      setAlert({ message: currentContent.formValidation.allFieldsRequired, type: 'error' });
      return;
    }
    setLoading(true);
    try {
      // Find class and subject ObjectIds if available (otherwise send as is)
      const payload = {
        title: newAssignment.title,
        class: newAssignment.class,
        section: newAssignment.section,
        subject: newAssignment.subject, // Already ObjectId
        dueDate: newAssignment.dueDate,
        description: newAssignment.description,
        admin_id: user?.profile?._id || user?.profile?.userId || user?.profile?.user_id || '', // Add admin ID
      };
      const token = JSON.parse(localStorage.getItem('authToken'));
      const res = await axios.post(`${API_BASE_URL}/api/assignments`, payload, { // Use API_BASE_URL
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json',
        },
      });
      setAssignments(prev => [...prev, res.data]);
      setNewAssignment({ title: "", class: "", section: "", subject: "", dueDate: "", description: "" });
      setShowCreateForm(false);
      setAlert({ message: currentContent.successMessage, type: 'success' });
    } catch (err) {
      setAlert({ message: err.message || currentContent.errorMessage, type: 'error' });
    }
    setLoading(false);
  };

  if (!showCreateForm) {
    return null; // Don't render if the form is not supposed to be shown
  }

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-lg shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">{currentContent.createNewAssignment}</h2>
          <button
            onClick={() => { setShowCreateForm(false); setAlert({ message: '', type: '' }); }}
            className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="space-y-5">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.title} <span className="text-red-500">*</span></label>
              <input
                type="text"
                id="title"
                name="title"
                value={newAssignment.title}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                required
                placeholder={currentContent.titlePlaceholder}
              />
            </div>

            {/* Class and Section (two columns on larger screens) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="class" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.class} <span className="text-red-500">*</span></label>
                <div className="relative">
                  <select
                    id="class"
                    name="class"
                    value={newAssignment.class}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
                    required
                  >
                    <option value="">{currentContent.selectClass}</option>
                    {uniqueClasses.map((cls) => (
                      <option key={cls._id || cls} value={cls._id || cls}>{cls.class_name || cls}</option>
                    ))}
                  </select>
                  <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
              <div>
                <label htmlFor="section" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.section} <span className="text-red-500">*</span></label>
                <div className="relative">
                  <select
                    id="section"
                    name="section"
                    value={newAssignment.section}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
                    required
                  >
                    <option value="">{currentContent.selectSection}</option>
                    {uniqueSections.map((sec) => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                  <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>

            {/* Subject and Due Date (two columns on larger screens) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.subject} <span className="text-red-500">*</span></label>
                <select
                  id="subject"
                  name="subject"
                  value={newAssignment.subject}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
                  required
                >
                  <option value="">{currentContent.selectSubject}</option>
                  {uniqueSubjects.map((subj) => (
                    <option key={subj._id || subj} value={subj._id || subj}>{subj.name || subj}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.dueDate} <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  id="dueDate"
                  name="dueDate"
                  value={newAssignment.dueDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.description}</label>
              <textarea
                id="description"
                name="description"
                value={newAssignment.description}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                rows="3"
                placeholder={currentContent.descriptionPlaceholder}
              ></textarea>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => { setShowCreateForm(false); setAlert({ message: '', type: '' }); }}
                className="flex items-center px-5 py-2.5 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-300 focus:ring-opacity-50 transition-colors"
              >
                <X className="mr-2" size={20} />
                {currentContent.cancel}
              </button>
              <button
                type="submit"
                className="flex items-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50 transition-colors"
              >
                <PlusCircle className="mr-2" size={25} />
                {currentContent.create}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAssignment;