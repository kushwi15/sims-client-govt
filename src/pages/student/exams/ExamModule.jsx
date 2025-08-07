import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Award, CheckCircle, XCircle, BarChart2 } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the language hook

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

const ExamModule = () => {
 const [studentData, setStudentData] = useState(null);
 const [subjectsConfig, setSubjectsConfig] = useState(null);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState(null);
 const userprofileval = JSON.parse(localStorage.getItem('userprofile'));
 const { isEnglish } = useLanguage();

 const content = useMemo(() => ({
  en: {
   loadingResults: 'Loading Exam Results...',
   studentDataNotFound: 'Student Data Not Found',
   unableToLoad: 'Unable to load your exam results. Please try again later.',
   retry: 'Retry',
   myExamResults: 'My Exam Results',
   welcome: 'Welcome,',
   rollNo: 'Roll No',
   totalMarksScored: 'Total Marks Scored',
   overallPercentage: 'Overall Percentage',
   subjectWiseScores: 'Subject-wise Scores',
   subject: 'Subject',
   maxMarks: 'Max Marks',
   marksScored: 'Marks Scored',
   percentage: 'Percentage (%)',
   status: 'Status',
   excellent: 'Excellent',
   good: 'Good',
   needsImprovement: 'Needs Improvement',
   errorUserId: 'Student user_id not found. Please log in again.',
   errorNoData: 'No exam data available. Please contact your teacher or administrator.',
   errorNoSubjects: 'No subjects found. Please contact your teacher or administrator.',
   errorProfileNotFound: 'Student profile not found. Please contact your administrator.',
   errorAccessDenied: 'Access denied. Please check your permissions.',
   errorFailedToLoad: 'Failed to load exam data. Please try again.',
  },
  te: {
   loadingResults: 'పరీక్షా ఫలితాలు లోడ్ అవుతున్నాయి...',
   studentDataNotFound: 'విద్యార్థి డేటా కనుగొనబడలేదు',
   unableToLoad: 'మీ పరీక్షా ఫలితాలను లోడ్ చేయలేకపోయాము. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
   retry: 'మళ్లీ ప్రయత్నించండి',
   myExamResults: 'నా పరీక్షా ఫలితాలు',
   welcome: 'స్వాగతం,',
   rollNo: 'రోల్ నెం',
   totalMarksScored: 'మొత్తం మార్కులు',
   overallPercentage: 'మొత్తం శాతం',
   subjectWiseScores: 'విషయం వారీగా స్కోర్లు',
   subject: 'విషయం',
   maxMarks: 'గరిష్ట మార్కులు',
   marksScored: 'సాధించిన మార్కులు',
   percentage: 'శాతం (%)',
   status: 'స్థితి',
   excellent: 'అద్భుతమైనది',
   good: 'మంచిది',
   needsImprovement: 'మెరుగుదల అవసరం',
   errorUserId: 'విద్యార్థి వినియోగదారు ID కనుగొనబడలేదు. దయచేసి మళ్లీ లాగిన్ అవ్వండి.',
   errorNoData: 'పరీక్ష డేటా అందుబాటులో లేదు. దయచేసి మీ ఉపాధ్యాయుడు లేదా నిర్వాహకుడిని సంప్రదించండి.',
   errorNoSubjects: 'విషయాలు కనుగొనబడలేదు. దయచేసి మీ ఉపాధ్యాయుడు లేదా నిర్వాహకుడిని సంప్రదించండి.',
   errorProfileNotFound: 'విద్యార్థి ప్రొఫైల్ కనుగొనబడలేదు. దయచేసి మీ నిర్వాహకుడిని సంప్రదించండి.',
   errorAccessDenied: 'యాక్సెస్ నిరాకరించబడింది. దయచేసి మీ అనుమతులను తనిఖీ చేయండి.',
   errorFailedToLoad: 'పరీక్ష డేటాను లోడ్ చేయడంలో విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
  }
 }), [isEnglish]);

 // Helper to get auth headers
 const getAuthHeaders = () => {
  const token = JSON.parse(localStorage.getItem('authToken'));
  return token ? { Authorization: `Bearer ${token}` } : {};
 };

 useEffect(() => {
  setLoading(true);
  setError(null);

  const studentUserId = userprofileval?.user_id;
  if (!studentUserId) {
   setError(content.en.errorUserId);
   setLoading(false);
   return;
  }

  axios.get(`${API_BASE_URL}/api/students/exams/${studentUserId}`, {
   headers: getAuthHeaders(),
  })
   .then(examRes => {
    if (!examRes.data.student || !examRes.data.subjectsConfig) {
     setError(content.en.errorNoData);
     setLoading(false);
     return;
    }
    const subjectsCount = Object.keys(examRes.data.subjectsConfig).length;
    if (subjectsCount === 0) {
     setError(content.en.errorNoSubjects);
     setLoading(false);
     return;
    }
    setStudentData(examRes.data.student);
    setSubjectsConfig(examRes.data.subjectsConfig);
    setLoading(false);
   })
   .catch(err => {
    if (err.response?.status === 404) {
     setError(content.en.errorProfileNotFound);
    } else if (err.response?.status === 403) {
     setError(content.en.errorAccessDenied);
    } else {
     setError(err.response?.data?.message || content.en.errorFailedToLoad);
    }
    setLoading(false);
   });
 }, [isEnglish, content]); // Added `content` to dependency array to re-fetch on language change

 const totalScoredMarks = useMemo(() => {
  if (!studentData || !subjectsConfig) return 0;
  return Object.keys(subjectsConfig).reduce((total, subject) => total + (studentData.marks[subject] || 0), 0);
 }, [studentData, subjectsConfig]);

 const totalMaxMarks = useMemo(() => {
  if (!subjectsConfig) return 0;
  return Object.keys(subjectsConfig).reduce((total, subject) => total + (subjectsConfig[subject].maxMarks || 0), 0);
 }, [subjectsConfig]);

 const overallPercentage = totalMaxMarks > 0 ? ((totalScoredMarks / totalMaxMarks) * 100).toFixed(2) : 0;

 const overallPerformanceCategory = useMemo(() => {
  if (overallPercentage >= 75) return { label: isEnglish ? content.en.excellent : content.te.excellent, color: 'text-green-600', icon: CheckCircle };
  if (overallPercentage >= 50) return { label: isEnglish ? content.en.good : content.te.good, color: 'text-yellow-600', icon: Award };
  return { label: isEnglish ? content.en.needsImprovement : content.te.needsImprovement, color: 'text-red-600', icon: XCircle };
 }, [overallPercentage, isEnglish]);

 if (loading) {
  return (
   <div className="p-6 bg-gray-50 min-h-screen font-sans antialiased flex items-center justify-center">
    <div className="bg-white rounded-xl shadow-lg p-8 text-center text-gray-700">
     <svg className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
     </svg>
     <h2 className="text-2xl font-bold mb-2">{isEnglish ? content.en.loadingResults : content.te.loadingResults}</h2>
    </div>
   </div>
  );
 }

 if (error || !studentData || !subjectsConfig) {
  return (
   <div className="p-6 bg-gray-50 min-h-screen font-sans antialiased flex items-center justify-center">
    <div className="bg-white rounded-xl shadow-lg p-8 text-center text-gray-700">
     <XCircle size={48} className="text-red-500 mx-auto mb-4" />
     <h2 className="text-2xl font-bold mb-2">{isEnglish ? content.en.studentDataNotFound : content.te.studentDataNotFound}</h2>
     <p>{error || (isEnglish ? content.en.unableToLoad : content.te.unableToLoad)}</p>
     <button
      onClick={() => window.location.reload()}
      className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
     >
      {isEnglish ? content.en.retry : content.te.retry}
     </button>
    </div>
   </div>
  );
 }

 return (
  <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
   <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 pb-4 border-b border-gray-200">
    <div className="flex items-center gap-3">
     <BookOpen size={32} className="text-indigo-600" />
     <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
      {isEnglish ? content.en.myExamResults : content.te.myExamResults}
     </h1>
    </div>
    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-base sm:text-lg font-medium text-gray-700">
     <span className="text-gray-500 text-sm sm:text-base">{isEnglish ? content.en.welcome : content.te.welcome}</span>
     <span className="font-semibold">
      {studentData.name} ({isEnglish ? content.en.rollNo : content.te.rollNo}: {studentData.rollNo})
     </span>
    </div>
   </div>

   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
    <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg shadow-md flex items-center justify-between">
     <div>
      <p className="text-sm font-medium opacity-80">{isEnglish ? content.en.totalMarksScored : content.te.totalMarksScored}</p>
      <p className="text-3xl font-bold">{totalScoredMarks} / {totalMaxMarks}</p>
     </div>
     <Award size={48} className="opacity-70" />
    </div>

    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex items-center justify-between">
     <div>
      <p className="text-sm font-medium text-gray-600">{isEnglish ? content.en.overallPercentage : content.te.overallPercentage}</p>
      <p className="text-3xl font-bold text-gray-900">{overallPercentage}%</p>
     </div>
     <div className={`flex items-center gap-2 ${overallPerformanceCategory.color}`}>
      <overallPerformanceCategory.icon size={32} />
      <span className="text-xl font-semibold">{overallPerformanceCategory.label}</span>
     </div>
    </div>
   </div>

   <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
    <BarChart2 size={24} className="text-teal-600" /> {isEnglish ? content.en.subjectWiseScores : content.te.subjectWiseScores}
   </h2>
   <div className="overflow-x-auto bg-white rounded-lg shadow-md border border-gray-200">
    <table className="min-w-full divide-y divide-gray-200">
     <thead className="bg-gray-100">
      <tr>
       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{isEnglish ? content.en.subject : content.te.subject}</th>
       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{isEnglish ? content.en.maxMarks : content.te.maxMarks}</th>
       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{isEnglish ? content.en.marksScored : content.te.marksScored}</th>
       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{isEnglish ? content.en.percentage : content.te.percentage}</th>
       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{isEnglish ? content.en.status : content.te.status}</th>
      </tr>
     </thead>
     <tbody className="bg-white divide-y divide-gray-200">
      {Object.keys(subjectsConfig).map((subject) => {
       const exam = {
        subject: subject,
        maxMarks: subjectsConfig[subject].maxMarks,
       };
       const scored = studentData.marks[exam.subject] || 0;
       const percentage = exam.maxMarks > 0 ? ((scored / exam.maxMarks) * 100).toFixed(2) : 0;
       const status = percentage >= 75 ? (isEnglish ? content.en.excellent : content.te.excellent) : percentage >= 50 ? (isEnglish ? content.en.good : content.te.good) : (isEnglish ? content.en.needsImprovement : content.te.needsImprovement);
       const statusColor = percentage >= 75 ? 'text-green-600' : percentage >= 50 ? 'text-yellow-600' : 'text-red-600';

       return (
        <tr key={exam.subject} className="hover:bg-gray-50">
         <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{exam.subject}</td>
         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{exam.maxMarks}</td>
         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{scored}</td>
         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{percentage}%</td>
         <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${statusColor}`}>{status}</td>
        </tr>
       );
      })}
     </tbody>
    </table>
   </div>
  </div>
 );
};

export default ExamModule;