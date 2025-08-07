import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { saveAs } from 'file-saver';
import {
  FileText, // For View Details button
  Edit, // For Grade/Edit button
  ArrowLeft, // For back button
  UserCheck, // Main icon for Submissions
  Download, // For download button
} from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the useLanguage hook

const token = JSON.parse(localStorage.getItem('authToken'));

// Access API_BASE_URL from environment variables
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development
const API_BASE_URL = `${API_URL}/api`; // Use the base URL for the API endpoint

const ViewSubmissions = ({ onBackToAssignmentModule, selectedClassFilter, allAvailableClasses }) => {
  const { isEnglish } = useLanguage();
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
      totalSubmissions: 'Total Submissions',
      loading: 'Loading submissions...',
      noSubmissions: 'No submissions found matching your criteria.',
      studentName: 'Student Name',
      assignment: 'Assignment',
      class: 'Class',
      subject: 'Subject',
      submittedOn: 'Submitted On',
      status: 'Status',
      grade: 'Grade',
      actions: 'Actions',
      viewDetails: 'View Details',
      gradeSubmission: 'Grade Submission',
      downloadSubmission: 'Download Submission',
      downloadingAlert: (numFiles, studentName) => `Downloading ${numFiles} file(s) for ${studentName}.`,
      downloadFailed: 'Failed to download file(s).',
      noFiles: 'No file(s) available for download for this submission.',
      close: 'Close',
      detailsModalTitle: 'Submission Details',
      detailsStudentName: 'Student Name:',
      detailsAssignment: 'Assignment:',
      detailsClass: 'Class:',
      detailsSubject: 'Subject:',
      detailsSubmittedOn: 'Submitted On:',
      detailsStatus: 'Status:',
      detailsGrade: 'Grade:',
      detailsFeedback: 'Feedback:',
      detailsFiles: 'Submitted File(s):',
      noFeedback: 'No feedback provided.',
      file: (idx) => `File ${idx + 1}`,
      gradeModalTitle: 'Grade Submission',
      gradeLabel: 'Grade:',
      gradePlaceholder: 'e.g., A+, B, 95%',
      feedbackLabel: 'Feedback:',
      feedbackPlaceholder: 'Provide feedback for the student...',
      cancel: 'Cancel',
      saveGrade: 'Save Grade',
      saveGradeFailed: 'Failed to save grade.',
      saveGradeSuccess: (grade) => `Graded submission successfully with grade: ${grade}`,
      na: 'N/A',
    },
    te: {
      studentSubmissions: 'విద్యార్థి సమర్పణలు',
      backToAssignments: 'అసైన్‌మెంట్‌లకు తిరిగి వెళ్ళు',
      searchSubmissions: 'సమర్పణలను వెతకండి:',
      searchPlaceholder: 'విద్యార్థి, అసైన్‌మెంట్, సబ్జెక్టు ద్వారా వెతకండి...',
      filterByStatus: 'స్థితి ద్వారా ఫిల్టర్ చేయండి:',
      all: 'అన్నీ',
      graded: 'గ్రేడెడ్',
      pending: 'పెండింగ్',
      late: 'లేట్',
      filterByClass: 'తరగతి ద్వారా ఫిల్టర్ చేయండి:',
      totalSubmissions: 'మొత్తం సమర్పణలు',
      loading: 'సమర్పణలు లోడ్ అవుతున్నాయి...',
      noSubmissions: 'మీ ప్రమాణాలకు సరిపోలే సమర్పణలు లేవు.',
      studentName: 'విద్యార్థి పేరు',
      assignment: 'అసైన్‌మెంట్',
      class: 'తరగతి',
      subject: 'సబ్జెక్టు',
      submittedOn: 'సమర్పించిన తేదీ',
      status: 'స్థితి',
      grade: 'గ్రేడ్',
      actions: 'చర్యలు',
      viewDetails: 'వివరాలు చూడండి',
      gradeSubmission: 'గ్రేడ్ సమర్పణ',
      downloadSubmission: 'సమర్పణను డౌన్‌లోడ్ చేయండి',
      downloadingAlert: (numFiles, studentName) => `${studentName} కోసం ${numFiles} ఫైళ్లను డౌన్‌లోడ్ చేస్తోంది.`,
      downloadFailed: 'ఫైళ్లను డౌన్‌లోడ్ చేయడంలో విఫలమైంది.',
      noFiles: 'ఈ సమర్పణ కోసం డౌన్‌లోడ్ చేయడానికి ఫైళ్లు అందుబాటులో లేవు.',
      close: 'మూసివేయి',
      detailsModalTitle: 'సమర్పణ వివరాలు',
      detailsStudentName: 'విద్యార్థి పేరు:',
      detailsAssignment: 'అసైన్‌మెంట్:',
      detailsClass: 'తరగతి:',
      detailsSubject: 'సబ్జెక్టు:',
      detailsSubmittedOn: 'సమర్పించిన తేదీ:',
      detailsStatus: 'స్థితి:',
      detailsGrade: 'గ్రేడ్:',
      detailsFeedback: 'ఫీడ్‌బ్యాక్:',
      detailsFiles: 'సమర్పించిన ఫైళ్లు:',
      noFeedback: 'ఫీడ్‌బ్యాక్ అందించబడలేదు.',
      file: (idx) => `ఫైల్ ${idx + 1}`,
      gradeModalTitle: 'గ్రేడ్ సమర్పణ',
      gradeLabel: 'గ్రేడ్:',
      gradePlaceholder: 'ఉదా., A+, B, 95%',
      feedbackLabel: 'ఫీడ్‌బ్యాక్:',
      feedbackPlaceholder: 'విద్యార్థి కోసం ఫీడ్‌బ్యాక్ ఇవ్వండి...',
      cancel: 'రద్దు చేయండి',
      saveGrade: 'గ్రేడ్‌ను సేవ్ చేయండి',
      saveGradeFailed: 'గ్రేడ్‌ను సేవ్ చేయడంలో విఫలమైంది.',
      saveGradeSuccess: (grade) => `సమర్పణ విజయవంతంగా గ్రేడ్ చేయబడింది: గ్రేడ్ - ${grade}`,
      na: 'వర్తించదు',
    },
  };

  const t = (key, ...args) => {
    const translation = content[isEnglish ? 'en' : 'te'][key];
    if (typeof translation === 'function') {
      return translation(...args);
    }
    return translation;
  };

  const [allSubmissions, setAllSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filterStatus, setFilterStatus] = useState(t('all'));
  const [filterClass, setFilterClass] = useState(selectedClassFilter || "All");
  const [searchTerm, setSearchTerm] = useState("");

  const [showViewDetailsModal, setShowViewDetailsModal] = useState(false);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [currentGrade, setCurrentGrade] = useState('');
  const [currentFeedback, setCurrentFeedback] = useState('');

  const availableClasses = allAvailableClasses || ["All", "Class 9", "Class 10", "Class 11"];
  const allAvailableStatuses = [t('all'), t('graded'), t('pending'), t('late')];

  useEffect(() => {
    // This effect ensures the filterStatus is updated when the language changes
    setFilterStatus(t('all'));
  }, [isEnglish]);

  useEffect(() => {
    const fetchAllSubmissions = async () => {
      setLoading(true);
      try {
        const assignmentsRes = await axios.get(`${API_BASE_URL}/assignments/under-my-admin`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        const submissionsArr = await Promise.all(
          assignmentsRes.data.map(async (assignment) => {
            try {
              if (!assignment._id || typeof assignment._id !== 'string' || assignment._id.length !== 24) {
                return [];
              }
              const res = await axios.get(`${API_BASE_URL}/assignment-submissions/${assignment._id}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
              });
              return res.data.map(sub => {
                const status = sub.grade ? t('graded') : t('pending');
                return {
                  ...sub,
                  assignmentTitle: assignment.title,
                  class: assignment.class?.class_name || '',
                  section: assignment.section || '',
                  subject: assignment.subject?.name || '',
                  student_id: sub.student_id || null,
                  studentName: sub.student_id ? `${sub.student_id.full_name}(${sub.student_id.user_id})` : '',
                  submittedDate: sub.submitted_at ? new Date(sub.submitted_at).toISOString().slice(0, 10) : '',
                  status: status, // Now using the translated status
                  grade: sub.grade || t('na'),
                  feedback: sub.remarks || '',
                  files: Array.isArray(sub.files) ? sub.files : [],
                  submissionId: sub._id,
                };
              });
            } catch (err) {
              console.error('Error fetching submissions for assignment in ViewSubmissions:', assignment._id, err.message);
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
  }, [isEnglish]); // Re-fetch data when language changes

  const filteredSubmissions = allSubmissions.filter(submission => {
    const matchesStatus = filterStatus === t('all') || submission.status === filterStatus;
    const matchesClass = filterClass === "All" || submission.class === filterClass;
    const matchesSearch = searchTerm === "" ||
      submission.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.assignmentTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.subject.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesClass && matchesSearch;
  });

  function getFileExtension(url) {
    const match = url ? url.match(/\.[0-9a-z]+$/i) : null;
    return match ? match[0] : '';
  }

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
        alert(t('downloadingAlert', submission.files.length, submission.studentName));
      } catch (err) {
        alert(t('downloadFailed'));
      }
    } else {
      alert(t('noFiles'));
    }
  };

  const handleViewDetails = (submissionId) => {
    const submission = allSubmissions.find(s => s.submissionId === submissionId);
    setSelectedSubmission(submission);
    setShowViewDetailsModal(true);
  };

  const handleGrade = (submissionId) => {
    const submission = allSubmissions.find(s => s.submissionId === submissionId);
    setSelectedSubmission(submission);
    setCurrentGrade(submission?.grade === '-' ? '' : submission?.grade || '');
    setCurrentFeedback(submission?.feedback || '');
    setShowGradeModal(true);
  };

  const saveGrade = async () => {
    if (!selectedSubmission) return;
    try {
      await axios.put(`${API_BASE_URL}/assignment-submissions/grade/${selectedSubmission.submissionId}/under-my-admin`, {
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
                grade: currentGrade.trim() === "" ? t('na') : currentGrade,
                feedback: currentFeedback,
                status: t('graded'),
              }
            : s
        )
      );
      alert(t('saveGradeSuccess', currentGrade));
      setShowGradeModal(false);
      setSelectedSubmission(null);
      setCurrentGrade('');
      setCurrentFeedback('');
    } catch (err) {
      alert(t('saveGradeFailed'));
    }
  };

  const handleGoBack = () => {
    onBackToAssignmentModule(filterClass);
  };

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-gray-200">
        <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight mb-4 md:mb-0 flex items-center gap-3">
          <UserCheck size={36} className="text-blue-600" />
          {t('studentSubmissions')}
        </h1>
        <button
          onClick={handleGoBack}
          className="px-5 py-2.5 bg-gray-600 text-white rounded-lg text-sm font-semibold hover:bg-gray-700 transition duration-200 shadow-md flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-gray-500 focus:ring-opacity-50 transform hover:-translate-y-0.5"
        >
          <ArrowLeft className="mr-2" size={20} /> {t('backToAssignments')}
        </button>
      </div>

      {/* Filters and Search */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">{t('searchSubmissions')}</label>
          <input
            type="text"
            id="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 transition-colors"
          />
        </div>
        <div>
          <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700 mb-1">{t('filterByStatus')}</label>
          <div className="relative">
            <select
              id="statusFilter"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
            >
              {allAvailableStatuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
        <div>
          <label htmlFor="classFilter" className="block text-sm font-medium text-gray-700 mb-1">{t('filterByClass')}</label>
          <div className="relative">
            <select
              id="classFilter"
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="block w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white pr-10 text-gray-900 transition-colors cursor-pointer"
            >
              {availableClasses.map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
            <svg className="w-5 h-5 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
        <div className="flex items-end">
          <div className="bg-white p-3 rounded-xl shadow-md border border-gray-200 flex flex-col justify-center items-center text-center w-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">{t('totalSubmissions')}</h3>
            <p className="text-3xl font-bold text-blue-600">
              {filteredSubmissions.length}
            </p>
          </div>
        </div>
      </div>

      {/* Submissions Table */}
      <div className="rounded-xl border border-gray-200 shadow-lg overflow-hidden overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('studentName')}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('assignment')}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('class')}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('subject')}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('submittedOn')}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('status')}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('grade')}</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan="8" className="px-6 py-6 text-center text-gray-500">{t('loading')}</td>
              </tr>
            ) : filteredSubmissions.length > 0 ? (
              filteredSubmissions.map((submission) => {
                return (
                  <tr key={submission.submissionId} className="transition-colors duration-200 hover:bg-blue-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{submission.student_id?.full_name && submission.student_id?.user_id
                      ? `${submission.student_id.full_name}(${submission.student_id.user_id})`
                      : t('na')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{submission.assignmentTitle}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{submission.class}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{submission.subject}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{submission.submittedDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-semibold
                        ${submission.status === t('graded') ? "bg-green-100 text-green-800" :
                          submission.status === t('pending') ? "bg-yellow-100 text-yellow-800" :
                            "bg-red-100 text-red-800"
                        }`}>
                        {submission.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{submission.grade}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          className="p-2.5 rounded-full text-blue-600 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                          onClick={() => handleViewDetails(submission.submissionId)}
                          title={t('viewDetails')}
                        >
                          <FileText size={20} />
                        </button>
                        <button
                          className="p-2.5 rounded-full text-indigo-600 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                          onClick={() => handleGrade(submission.submissionId)}
                          title={t('gradeSubmission')}
                        >
                          <Edit size={20} />
                        </button>
                        <button
                          className="p-2.5 rounded-full text-gray-600 bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                          onClick={() => handleDownload(submission.submissionId)}
                          title={t('downloadSubmission')}
                        >
                          <Download size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="px-6 py-6 text-center text-gray-500">
                  {t('noSubmissions')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* View Details Modal */}
      {showViewDetailsModal && selectedSubmission && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6 relative">
            <button
              onClick={() => setShowViewDetailsModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              title={t('close')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">{t('detailsModalTitle')}</h2>
            <div className="space-y-3 text-gray-700">
              <p><strong>{t('detailsStudentName')}</strong> {selectedSubmission.studentName}</p>
              <p><strong>{t('detailsAssignment')}</strong> {selectedSubmission.assignmentTitle}</p>
              <p><strong>{t('detailsClass')}</strong> {selectedSubmission.class}</p>
              <p><strong>{t('detailsSubject')}</strong> {selectedSubmission.subject}</p>
              <p><strong>{t('detailsSubmittedOn')}</strong> {selectedSubmission.submittedDate}</p>
              <p><strong>{t('detailsStatus')}</strong> <span className={`px-2 py-1 rounded-full text-xs font-semibold ${selectedSubmission.status === t('graded') ? "bg-green-100 text-green-800" : selectedSubmission.status === t('pending') ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}`}>{selectedSubmission.status}</span></p>
              <p><strong>{t('detailsGrade')}</strong> {selectedSubmission.grade}</p>
              <p><strong>{t('detailsFeedback')}</strong> {selectedSubmission.feedback || t('noFeedback')}</p>
              <p><strong>{t('detailsFiles')}</strong> {selectedSubmission.files && selectedSubmission.files.length > 0 ? (
                <ul className="list-disc ml-6">
                  {selectedSubmission.files.map((fileUrl, idx) => (
                    <li key={idx}>
                      <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">{t('file', idx)}</a>
                    </li>
                  ))}
                </ul>
              ) : t('na')}</p>
            </div>
            <div className="mt-6 text-right">
              <button
                onClick={() => setShowViewDetailsModal(false)}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50"
              >
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grade Submission Modal */}
      {showGradeModal && selectedSubmission && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6 relative">
            <button
              onClick={() => setShowGradeModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              title={t('close')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">{t('gradeModalTitle')}</h2>
            <div className="space-y-4 text-gray-700">
              <p><strong>{t('detailsStudentName')}</strong> {selectedSubmission.studentName}</p>
              <p><strong>{t('detailsAssignment')}</strong> {selectedSubmission.assignmentTitle}</p>
              <div>
                <label htmlFor="gradeInput" className="block text-sm font-medium text-gray-700 mb-1">{t('gradeLabel')}</label>
                <input
                  type="text"
                  id="gradeInput"
                  value={currentGrade}
                  onChange={(e) => setCurrentGrade(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder={t('gradePlaceholder')}
                />
              </div>
              <div>
                <label htmlFor="feedbackInput" className="block text-sm font-medium text-gray-700 mb-1">{t('feedbackLabel')}</label>
                <textarea
                  id="feedbackInput"
                  value={currentFeedback}
                  onChange={(e) => setCurrentFeedback(e.target.value)}
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 resize-y"
                  placeholder={t('feedbackPlaceholder')}
                ></textarea>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowGradeModal(false)}
                className="px-5 py-2.5 bg-gray-300 text-gray-800 rounded-lg shadow-md hover:bg-gray-400 transition-colors focus:outline-none focus:ring-4 focus:ring-gray-300 focus:ring-opacity-50"
              >
                {t('cancel')}
              </button>
              <button
                onClick={saveGrade}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50"
              >
                {t('saveGrade')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewSubmissions;