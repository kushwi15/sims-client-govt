import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { saveAs } from 'file-saver';
import {
  FileText, // For View Details button
  Edit, // For Grade/Edit button
  ArrowLeft, // For back button
  UserCheck, // Main icon for Submissions
  Download, // For download button
  X, // Close button for modals
} from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the language context

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

// Language Content object for translations
const content = {
  en: {
    studentSubmissions: 'Student Submissions',
    backToAssignments: 'Back to Assignments',
    searchSubmissions: 'Search Submissions:',
    searchPlaceholder: 'Search by student, assignment, subject...',
    filterByStatus: 'Filter by Status:',
    all: 'All',
    graded: 'Graded',
    pending: 'Pending',
    late: 'Late',
    filterByClass: 'Filter by Class:',
    studentName: 'Student Name',
    assignmentTitle: 'Assignment Title',
    subject: 'Subject',
    submittedOn: 'Submitted On',
    status: 'Status',
    grade: 'Grade',
    actions: 'Actions',
    noSubmissionsFound: 'No submissions found matching your filters.',
    loadingSubmissions: 'Loading submissions...',
    viewDetails: 'View Details',
    gradeEdit: 'Grade/Edit',
    download: 'Download',
    details: 'Details',
    student: 'Student:',
    assignment: 'Assignment:',
    class: 'Class:',
    section: 'Section:',
    submitted: 'Submitted:',
    files: 'File(s):',
    feedback: 'Feedback:',
    close: 'Close',
    noFilesSubmitted: 'No files submitted.',
    gradeSubmission: 'Grade Submission',
    gradePlaceholder: 'e.g., A+',
    feedbackPlaceholder: 'e.g., Excellent work, keep it up!',
    saveGrade: 'Save Grade',
    cancel: 'Cancel',
    downloadingAlert: (count, studentName) => `Downloading ${count} file(s) for ${studentName}.`,
    downloadFailedAlert: 'Failed to download file(s).',
    noFilesToDownloadAlert: 'No file(s) available for download for this submission.',
    saveGradeFailedAlert: 'Failed to save grade.',
    gradedAlert: (id, grade, feedback) => `Graded submission ${id}: Grade - ${grade}, Feedback - ${feedback}`,
  },
  te: {
    studentSubmissions: 'విద్యార్థుల సమర్పణలు',
    backToAssignments: 'అసైన్‌మెంట్‌లకు తిరిగి వెళ్ళు',
    searchSubmissions: 'సమర్పణలను వెతకండి:',
    searchPlaceholder: 'విద్యార్థి, అసైన్‌మెంట్, సబ్జెక్ట్ ద్వారా వెతకండి...',
    filterByStatus: 'స్థితి ద్వారా ఫిల్టర్ చేయండి:',
    all: 'అన్నీ',
    graded: 'గ్రేడ్ చేయబడినవి',
    pending: 'పెండింగ్‌లో ఉన్నాయి',
    late: 'ఆలస్యం',
    filterByClass: 'తరగతి ద్వారా ఫిల్టర్ చేయండి:',
    studentName: 'విద్యార్థి పేరు',
    assignmentTitle: 'అసైన్‌మెంట్ శీర్షిక',
    subject: 'సబ్జెక్టు',
    submittedOn: 'సమర్పించిన తేదీ',
    status: 'స్థితి',
    grade: 'గ్రేడ్',
    actions: 'చర్యలు',
    noSubmissionsFound: 'మీ ఫిల్టర్‌లకు సరిపోయే సమర్పణలు లేవు.',
    loadingSubmissions: 'సమర్పణలు లోడ్ అవుతున్నాయి...',
    viewDetails: 'వివరాలను చూడండి',
    gradeEdit: 'గ్రేడ్/సవరించండి',
    download: 'డౌన్‌లోడ్ చేయండి',
    details: 'వివరాలు',
    student: 'విద్యార్థి:',
    assignment: 'అసైన్‌మెంట్:',
    class: 'తరగతి:',
    section: 'విభాగం:',
    submitted: 'సమర్పించినది:',
    files: 'ఫైల్(లు):',
    feedback: 'అభిప్రాయం:',
    close: 'మూసివేయండి',
    noFilesSubmitted: 'ఫైల్‌లు సమర్పించబడలేదు.',
    gradeSubmission: 'సమర్పణకు గ్రేడ్ ఇవ్వండి',
    gradePlaceholder: 'ఉదా., A+',
    feedbackPlaceholder: 'ఉదా., అద్భుతమైన పని, కొనసాగించండి!',
    saveGrade: 'గ్రేడ్‌ను సేవ్ చేయండి',
    cancel: 'రద్దు చేయండి',
    downloadingAlert: (count, studentName) => `${studentName} కోసం ${count} ఫైల్‌(లు) డౌన్‌లోడ్ అవుతున్నాయి.`,
    downloadFailedAlert: 'ఫైల్‌(లు) డౌన్‌లోడ్ చేయడం విఫలమైంది.',
    noFilesToDownloadAlert: 'ఈ సమర్పణ కోసం డౌన్‌లోడ్ చేయడానికి ఫైల్‌(లు) అందుబాటులో లేవు.',
    saveGradeFailedAlert: 'గ్రేడ్‌ను సేవ్ చేయడం విఫలమైంది.',
    gradedAlert: (id, grade, feedback) => `సమర్పణ ${id} కి గ్రేడ్ చేయబడింది: గ్రేడ్ - ${grade}, అభిప్రాయం - ${feedback}`,
  },
};

const ViewSubmissions = ({ onBackToAssignmentModule, selectedClassFilter, allAvailableClasses }) => {
  const { isEnglish } = useLanguage();
  const currentContent = isEnglish ? content.en : content.te;

  const [allSubmissions, setAllSubmissions] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // State for filters and search - FIX: Use English/untranslated keys for state
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterClass, setFilterClass] = useState(selectedClassFilter || "All");
  const [searchTerm, setSearchTerm] = useState("");

  // States for modal management
  const [showViewDetailsModal, setShowViewDetailsModal] = useState(false);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [currentGrade, setCurrentGrade] = useState('');
  const [currentFeedback, setCurrentFeedback] = useState('');

  // FIX: Use English keys for the status options
  const allAvailableStatusKeys = ["All", "Graded", "Pending", "Late"];
  
  // Use the allAvailableClasses prop if passed, otherwise derive from assignments
  // FIX: Ensure this list contains the untranslated class names for use in the filter state
  const availableClasses = allAvailableClasses || ["All"];

  useEffect(() => {
    const fetchAllSubmissions = async () => {
      setLoading(true);
      try {
        const token = JSON.parse(localStorage.getItem('authToken'));
        const assignmentsRes = await axios.get(`${API_BASE_URL}/api/assignments`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        setAssignments(assignmentsRes.data);
        
        const submissionsArr = await Promise.all(
          assignmentsRes.data.map(async (assignment) => {
            try {
              const res = await axios.get(`${API_BASE_URL}/api/assignment-submissions/${assignment._id}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
              });
              return res.data.map(sub => {
                const isLate = new Date(sub.submitted_at) > new Date(assignment.dueDate);
                let submissionStatus = sub.grade ? 'Graded' : 'Pending';
                if (isLate && submissionStatus === 'Pending') {
                  submissionStatus = 'Late';
                }
                
                return {
                  ...sub,
                  assignmentTitle: assignment.title,
                  class: assignment.class?.class_name || '',
                  section: assignment.section || '',
                  subject: assignment.subject?.name || '',
                  student_id: sub.student_id || null,
                  studentName: sub.student_id ? `${sub.student_id.full_name}(${sub.student_id.user_id})` : '',
                  submittedDate: sub.submitted_at ? new Date(sub.submitted_at).toLocaleDateString() : '',
                  status: submissionStatus, // Use a consistent English status key
                  grade: sub.grade || '-',
                  feedback: sub.remarks || '',
                  files: Array.isArray(sub.files) ? sub.files : [],
                  submissionId: sub._id,
                };
              });
            } catch {
              return [];
            }
          })
        );
        setAllSubmissions(submissionsArr.flat());
      } catch (err) {
        // handle error
      }
      setLoading(false);
    };
    fetchAllSubmissions();
  }, []);

  // Filter submissions based on current criteria
  // FIX: Compare state variables (English keys) with data fields (also English keys)
  const filteredSubmissions = allSubmissions.filter(submission => {
    const matchesStatus = filterStatus === 'All' || submission.status === filterStatus;
    const matchesClass = filterClass === 'All' || submission.class === filterClass;
    const matchesSearch = searchTerm === "" ||
      submission.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.assignmentTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.subject.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesClass && matchesSearch;
  });

  // Helper to get file extension from URL
  function getFileExtension(url) {
    const match = url ? url.match(/\.[0-9a-z]+$/i) : null;
    return match ? match[0] : '';
  }

  // Handle Download: Download all files for a submission
  const handleDownload = async (submissionId) => {
    const submission = allSubmissions.find(s => s.submissionId === submissionId);
    if (submission && submission.files && submission.files.length > 0) {
      try {
        for (let i = 0; i < submission.files.length; i++) {
          const fileUrl = submission.files[i];
          const response = await axios.get(fileUrl, { responseType: 'blob' });
          saveAs(
            response.data,
            `${submission.studentName.replace(/\s/g, '_')}_${submission.assignmentTitle.replace(/\s/g, '_')}_file${i + 1}${getFileExtension(fileUrl)}`
          );
        }
        alert(currentContent.downloadingAlert(submission.files.length, submission.studentName));
      } catch (err) {
        alert(currentContent.downloadFailedAlert);
      }
    } else {
      alert(currentContent.noFilesToDownloadAlert);
    }
  };

  // Handle View Details: Opens a modal with submission details
  const handleViewDetails = (submissionId) => {
    const submission = allSubmissions.find(s => s.submissionId === submissionId);
    setSelectedSubmission(submission);
    setShowViewDetailsModal(true);
  };

  // Handle Grade: Opens a modal to input grade and feedback
  const handleGrade = (submissionId) => {
    const submission = allSubmissions.find(s => s.submissionId === submissionId);
    setSelectedSubmission(submission);
    setCurrentGrade(submission?.grade === '-' ? '' : submission?.grade || '');
    setCurrentFeedback(submission?.feedback || '');
    setShowGradeModal(true);
  };

  // Handle saving the grade from the modal (PATCH to backend)
  const saveGrade = async () => {
    if (!selectedSubmission) return;
    try {
      const token = JSON.parse(localStorage.getItem('authToken'));
      await axios.put(`${API_BASE_URL}/api/assignment-submissions/grade/${selectedSubmission.submissionId}`, {
        grade: currentGrade,
        remarks: currentFeedback,
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setAllSubmissions(prevSubmissions =>
        prevSubmissions.map(s =>
          s.submissionId === selectedSubmission.submissionId
            ? {
              ...s,
              grade: currentGrade.trim() === "" ? "-" : currentGrade,
              feedback: currentFeedback,
              status: "Graded" // Mark as graded
            }
            : s
        )
      );
      alert(currentContent.gradedAlert(selectedSubmission.submissionId, currentGrade, currentFeedback));
      setShowGradeModal(false); // Close modal after saving
      setSelectedSubmission(null);
      setCurrentGrade('');
      setCurrentFeedback('');
    } catch (err) {
      alert(currentContent.saveGradeFailedAlert);
    }
  };

  // Function to go back to AssignmentModule using the prop
  const handleGoBack = () => {
    onBackToAssignmentModule(filterClass);
  };

  // Helper to map English status keys to translated strings for display
  const displayStatus = (statusKey) => {
    switch (statusKey) {
      case 'All': return currentContent.all;
      case 'Graded': return currentContent.graded;
      case 'Pending': return currentContent.pending;
      case 'Late': return currentContent.late;
      default: return statusKey;
    }
  };
  
  // Helper to get translated status for the table
  const getTranslatedStatusForTable = (statusKey) => {
    switch (statusKey) {
      case 'Graded': return currentContent.graded;
      case 'Pending': return currentContent.pending;
      case 'Late': return currentContent.late;
      default: return statusKey;
    }
  };

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-gray-200">
        <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight mb-4 md:mb-0 flex items-center gap-3">
          <UserCheck size={36} className="text-blue-600" />
          {currentContent.studentSubmissions}
        </h1>
        <button
          onClick={handleGoBack}
          className="px-5 py-2.5 bg-gray-600 text-white rounded-lg text-sm font-semibold hover:bg-gray-700 transition duration-200 shadow-md flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-gray-500 focus:ring-opacity-50 transform hover:-translate-y-0.5"
        >
          <ArrowLeft className="mr-2" size={20} /> {currentContent.backToAssignments}
        </button>
      </div>

      {/* Filters and Search */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.searchSubmissions}</label>
          <input
            type="text"
            id="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={currentContent.searchPlaceholder}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 transition-colors"
          />
        </div>
        <div>
          <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.filterByStatus}</label>
          <div className="relative">
            <select
              id="statusFilter"
              value={filterStatus} // FIX: Use English key
              onChange={(e) => setFilterStatus(e.target.value)} // FIX: Save English key
              className="block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
            >
              {allAvailableStatusKeys.map(statusKey => (
                <option key={statusKey} value={statusKey}>{displayStatus(statusKey)}</option> // FIX: Display translated string
              ))}
            </select>
            <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
        <div>
          <label htmlFor="classFilter" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.filterByClass}</label>
          <div className="relative">
            <select
              id="classFilter"
              value={filterClass} // FIX: Use English class name
              onChange={(e) => setFilterClass(e.target.value)} // FIX: Save English class name
              className="block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
            >
              {availableClasses.map(cls => (
                <option key={cls} value={cls}>{cls === 'All' ? currentContent.all : cls}</option> // FIX: Display translated "All"
              ))}
            </select>
            <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
      </div>
      {/* Submissions Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow-md border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {currentContent.studentName}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {currentContent.assignmentTitle}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {currentContent.subject}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {currentContent.submittedOn}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {currentContent.status}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {currentContent.grade}
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {currentContent.actions}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-6 py-4 text-center text-gray-500 text-lg">
                  {currentContent.loadingSubmissions}
                </td>
              </tr>
            ) : filteredSubmissions.length > 0 ? (
              filteredSubmissions.map((submission) => (
                <tr key={submission.submissionId} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {submission.studentName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {submission.assignmentTitle}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {submission.subject}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {submission.submittedDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full
                      ${submission.status === 'Graded' ? 'bg-green-100 text-green-800' :
                        submission.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'}`
                      }
                    >
                      {getTranslatedStatusForTable(submission.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {submission.grade}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button onClick={() => handleViewDetails(submission.submissionId)} className="inline-flex items-center p-2 rounded-full text-blue-600 hover:bg-blue-100 transition-colors" title={currentContent.viewDetails}>
                        <FileText size={20} />
                      </button>
                      <button onClick={() => handleGrade(submission.submissionId)} className="inline-flex items-center p-2 rounded-full text-indigo-600 hover:bg-indigo-100 transition-colors" title={currentContent.gradeEdit}>
                        <Edit size={20} />
                      </button>
                      <button onClick={() => handleDownload(submission.submissionId)} className="inline-flex items-center p-2 rounded-full text-green-600 hover:bg-green-100 transition-colors" title={currentContent.download}>
                        <Download size={20} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="px-6 py-4 text-center text-gray-500 text-lg">
                  {currentContent.noSubmissionsFound}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* View Details Modal */}
      {showViewDetailsModal && selectedSubmission && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">{currentContent.details}</h2>
              <button
                onClick={() => setShowViewDetailsModal(false)}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 text-gray-800 space-y-4">
              <p><strong>{currentContent.student}</strong> {selectedSubmission.studentName}</p>
              <p><strong>{currentContent.assignment}</strong> {selectedSubmission.assignmentTitle}</p>
              <p><strong>{currentContent.class}</strong> {selectedSubmission.class}</p>
              <p><strong>{currentContent.section}</strong> {selectedSubmission.section}</p>
              <p><strong>{currentContent.subject}</strong> {selectedSubmission.subject}</p>
              <p><strong>{currentContent.submitted}</strong> {selectedSubmission.submittedDate}</p>
              <p><strong>{currentContent.status}</strong> {getTranslatedStatusForTable(selectedSubmission.status)}</p>
              <p><strong>{currentContent.grade}</strong> {selectedSubmission.grade}</p>
              <p><strong>{currentContent.feedback}</strong> {selectedSubmission.feedback || '-'}</p>
              <div>
                <p className="font-semibold mb-2">{currentContent.files}</p>
                {selectedSubmission.files.length > 0 ? (
                  <ul className="list-disc list-inside space-y-1">
                    {selectedSubmission.files.map((fileUrl, index) => (
                      <li key={index}>
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline break-all"
                        >
                          {fileUrl.split('/').pop()}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">{currentContent.noFilesSubmitted}</p>
                )}
              </div>
            </div>
            <div className="p-4 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowViewDetailsModal(false)}
                className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {currentContent.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grade Modal */}
      {showGradeModal && selectedSubmission && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">{currentContent.gradeSubmission}</h2>
              <button
                onClick={() => setShowGradeModal(false)}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label htmlFor="grade-input" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.grade}</label>
                <input
                  id="grade-input"
                  type="text"
                  value={currentGrade}
                  onChange={(e) => setCurrentGrade(e.target.value)}
                  placeholder={currentContent.gradePlaceholder}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 transition-colors"
                />
              </div>
              <div>
                <label htmlFor="feedback-input" className="block text-sm font-medium text-gray-700 mb-1">{currentContent.feedback}</label>
                <textarea
                  id="feedback-input"
                  value={currentFeedback}
                  onChange={(e) => setCurrentFeedback(e.target.value)}
                  placeholder={currentContent.feedbackPlaceholder}
                  rows="4"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 transition-colors"
                ></textarea>
              </div>
            </div>
            <div className="p-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowGradeModal(false)}
                className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {currentContent.cancel}
              </button>
              <button
                onClick={saveGrade}
                className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg shadow-md hover:bg-indigo-700 transition-colors"
              >
                <Edit className="mr-2 inline" size={16} /> {currentContent.saveGrade}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewSubmissions;