import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart2, BookA, LayoutList, Edit,
  TrendingUp, TrendingDown, MinusCircle, PieChart, XCircle, GraduationCap, Settings
} from 'lucide-react';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import TotalMarksModal from './TotalMarksModal';
import { useLanguage } from '../../../contexts/LanguageContext';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

const getAuthHeaders = () => {
  const token = JSON.parse(localStorage.getItem('authToken'));
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const ExamModule = () => {
  const { isEnglish } = useLanguage();
  const content = {
    en: {
      gradesAndReports: 'Grades & Reports',
      setExamMarks: 'Set Exam Marks',
      studentGrades: 'Student Grades',
      classReports: 'Class Reports',
      loadingExamData: 'Loading exam data...',
      failedToFetchData: 'Failed to fetch exam data.',
      studentMarks: 'Student Marks',
      rollNo: 'Roll No',
      studentName: 'Student Name',
      actions: 'Actions',
      edit: 'Edit',
      editGradesFor: 'Edit Grades for',
      maxMarks: 'Max Marks',
      marksScored: 'Marks Scored',
      cancel: 'Cancel',
      saveGrades: 'Save Grades',
      gradesSavedSuccessfully: 'Grades saved successfully!',
      failedToSaveGrades: 'Failed to save grades. Please try again.',
      classPerformanceReports: 'Class Performance Reports',
      details: 'Details',
      sectionSummary: 'Section Summary',
      section: 'Section',
      totalStudents: 'Total Students',
      avgPerformance: 'Avg. Performance (%)',
      good: 'Good',
      average: 'Average',
      poor: 'Poor',
      subjectPerformance: 'Subject Performance',
      subject: 'Subject',
      totalGraded: 'Total Graded',
      overallPerformance: 'Overall Performance',
      excellent: 'Excellent',
      noOverallPerformanceData: 'No overall performance data for this class yet.',
      marksAlert: (subject, max) => `Marks for ${subject} must be between 0 and ${max}.`,
      maxMarksUpdated: 'Max marks updated and saved to backend.',
      failedToUpdateMaxMarks: 'Failed to update max marks.',
    },
    te: {
      gradesAndReports: 'మార్కులు & నివేదికలు',
      setExamMarks: 'పరీక్ష గరిష్ట మార్కులు సెట్ చేయండి',
      studentGrades: 'విద్యార్థి మార్కులు',
      classReports: 'తరగతి నివేదికలు',
      loadingExamData: 'పరీక్ష డేటాను లోడ్ చేస్తోంది...',
      failedToFetchData: 'పరీక్ష డేటాను పొందడంలో విఫలమైంది.',
      studentMarks: 'విద్యార్థి మార్కులు',
      rollNo: 'రోల్ నెం',
      studentName: 'విద్యార్థి పేరు',
      actions: 'చర్యలు',
      edit: 'సవరించు',
      editGradesFor: 'కోసం మార్కులను సవరించండి',
      maxMarks: 'గరిష్ట మార్కులు',
      marksScored: 'పొందిన మార్కులు',
      cancel: 'రద్దు చేయండి',
      saveGrades: 'మార్కులను సేవ్ చేయండి',
      gradesSavedSuccessfully: 'మార్కులు విజయవంతంగా సేవ్ చేయబడ్డాయి!',
      failedToSaveGrades: 'మార్కులను సేవ్ చేయడంలో విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
      classPerformanceReports: 'తరగతి పనితీరు నివేదికలు',
      details: 'వివరాలు',
      sectionSummary: 'సెక్షన్ సారాంశం',
      section: 'సెక్షన్',
      totalStudents: 'మొత్తం విద్యార్థులు',
      avgPerformance: 'సగటు పనితీరు (%)',
      good: 'మంచి',
      average: 'సగటు',
      poor: 'పేలవమైన',
      subjectPerformance: 'విషయ పనితీరు',
      subject: 'సబ్జెక్టు',
      totalGraded: 'గ్రేడింగ్ చేయబడిన మొత్తం',
      overallPerformance: 'మొత్తం పనితీరు',
      excellent: 'అద్భుతమైన',
      noOverallPerformanceData: 'ఈ తరగతికి ఇంకా మొత్తం పనితీరు డేటా లేదు.',
      marksAlert: (subject, max) => `${subject} కోసం మార్కులు 0 నుండి ${max} మధ్య ఉండాలి.`,
      maxMarksUpdated: 'గరిష్ట మార్కులు అప్‌డేట్ చేయబడి, బ్యాకెండ్‌లో సేవ్ చేయబడ్డాయి.',
      failedToUpdateMaxMarks: 'గరిష్ట మార్కులను అప్‌డేట్ చేయడంలో విఫలమైంది.',
    },
  };
  const t = (key, ...args) => {
    let text = content[isEnglish ? 'en' : 'te'][key];
    if (typeof text === 'function') {
      return text(...args);
    }
    return text;
  };

  const [activeTab, setActiveTab] = useState('grades');
  const [activeReportClass, setActiveReportClass] = useState('Grade 5');
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [showTotalMarksModal, setShowTotalMarksModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [tempMarks, setTempMarks] = useState({});

  // Backend data states
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [results, setResults] = useState([]); // New state for Result data
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all data on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [overviewRes, subjectsRes, resultsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/exam-reports/overview`, { headers: getAuthHeaders() }),
          axios.get(`${API_BASE_URL}/api/subjects/under-my-admin`, { headers: getAuthHeaders() }),
          axios.get(`${API_BASE_URL}/api/exam-reports/results?class=${activeReportClass}`, { headers: getAuthHeaders() })
        ]);

        setStudents(overviewRes.data.students || []);
        setExams(overviewRes.data.exams || []);
        setGrades(overviewRes.data.grades || []);
        setSubjects(subjectsRes.data || []);
        setResults(resultsRes.data || []); // Store Result data

        // Set default class if available
        if (overviewRes.data.students && overviewRes.data.students.length > 0) {
          const classes = [...new Set(overviewRes.data.students.map(s => s.class))];
          setActiveReportClass(classes[0] || 'Grade 5');
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(t('failedToFetchData'));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [activeReportClass]); // Add activeReportClass as dependency

  // Build subjectsConfig from subjects array
  const subjectsConfig = useMemo(() => {
    const config = {};
    if (subjects && subjects.length > 0) {
      subjects.forEach(subj => {
        if (subj.name && subj.name !== 'Mathematics') { // Filter out Mathematics
          config[subj.name] = {
            maxMarks: subj.maxMarks || 100,
            passingMarks: subj.passingMarks || 35,
            _id: subj._id
          };
        }
      });
    }
    return config;
  }, [subjects]);

  // Helper: get students for current class
  const studentData = useMemo(() => {
    const filtered = students.filter(s => s.class === activeReportClass);
    return filtered;
  }, [students, activeReportClass]);

  // Helper: get subjects config for current class (assuming all classes share config)
  const currentSubjectsConfig = subjectsConfig;

  // Helper: get exams for current class
  const currentExams = useMemo(() => {
    return exams.filter(e => e.class === activeReportClass);
  }, [exams, activeReportClass]);

  // Helper: get marks for a student from Result model (by studentId)
  const getStudentMarks = (studentId) => {
    const studentResult = results.find(r => {
      const resultStudentId = typeof r.id === 'object' ? r.id.toString() : r.id;
      const targetStudentId = typeof studentId === 'object' ? studentId.toString() : studentId;
      return resultStudentId === targetStudentId;
    });
    return studentResult ? studentResult.marks || {} : {};
  };

  // Helper: getClassReportData (mimic previous logic, but from Result data)
  const getClassReportData = (className) => {
    const classStudents = students.filter(s => s.class === className);
    const sections = [...new Set(classStudents.map(s => s.section))];
    const sectionSummary = sections.map(section => {
      const sectionStudents = classStudents.filter(s => s.section === section);
      const studentsGraded = sectionStudents.filter(s => {
        const resultStudentId = typeof s.id === 'object' ? s.id.toString() : s.id;
        return results.some(r => {
          const rStudentId = typeof r.id === 'object' ? r.id.toString() : r.id;
          return rStudentId === resultStudentId;
        });
      }).length;
      const totalStudents = sectionStudents.length;
      let totalPercent = 0;
      let count = 0;
      sectionStudents.forEach(s => {
        const studentResult = results.find(r => {
          const resultStudentId = typeof r.id === 'object' ? r.id.toString() : r.id;
          const targetStudentId = typeof s.id === 'object' ? s.id.toString() : s.id;
          return resultStudentId === targetStudentId;
        });
        if (studentResult && studentResult.marks) {
          let total = 0, max = 0;
          Object.entries(studentResult.marks).forEach(([subject, marks]) => {
            const conf = subjectsConfig[subject];
            if (conf) {
              total += marks;
              max += conf.maxMarks;
            }
          });
          if (max > 0) {
            totalPercent += (total / max) * 100;
            count++;
          }
        }
      });
      const averagePercentage = count > 0 ? (totalPercent / count).toFixed(2) : 0;
      let good = 0, average = 0, poor = 0;
      sectionStudents.forEach(s => {
        const studentResult = results.find(r => {
          const resultStudentId = typeof r.id === 'object' ? r.id.toString() : r.id;
          const targetStudentId = typeof s.id === 'object' ? s.id.toString() : s.id;
          return resultStudentId === targetStudentId;
        });
        if (studentResult && studentResult.marks) {
          let total = 0, max = 0;
          Object.entries(studentResult.marks).forEach(([subject, marks]) => {
            const conf = subjectsConfig[subject];
            if (conf) {
              total += marks;
              max += conf.maxMarks;
            }
          });
          const percent = max > 0 ? (total / max) * 100 : 0;
          if (percent >= 70) good++;
          else if (percent >= 50) average++;
          else poor++;
        }
      });
      return {
        section,
        studentsGraded,
        totalStudents,
        averagePercentage,
        good,
        average,
        poor
      };
    });
    const subjectPerformance = Object.keys(subjectsConfig).map(subject => {
      let good = 0, average = 0, poor = 0, totalGradedStudents = 0;
      classStudents.forEach(s => {
        const studentResult = results.find(r => {
          const resultStudentId = typeof r.id === 'object' ? r.id.toString() : r.id;
          const targetStudentId = typeof s.id === 'object' ? s.id.toString() : s.id;
          return resultStudentId === targetStudentId;
        });
        if (studentResult && studentResult.marks && studentResult.marks[subject] !== undefined) {
          totalGradedStudents++;
          const percent = (studentResult.marks[subject] / (subjectsConfig[subject]?.maxMarks || 1)) * 100;
          if (percent >= 70) good++;
          else if (percent >= 50) average++;
          else poor++;
        }
      });
      return { subject, good, average, poor, totalGradedStudents };
    });
    let excellent = 0, good = 0, average = 0, poor = 0;
    classStudents.forEach(s => {
      const studentResult = results.find(r => {
        const resultStudentId = typeof r.id === 'object' ? r.id.toString() : r.id;
        const targetStudentId = typeof s.id === 'object' ? s.id.toString() : s.id;
        return resultStudentId === targetStudentId;
      });
      if (studentResult && studentResult.marks) {
        let total = 0, max = 0;
        Object.entries(studentResult.marks).forEach(([subject, marks]) => {
          const conf = subjectsConfig[subject];
          if (conf) {
            total += marks;
            max += conf.maxMarks;
          }
        });
        const percent = max > 0 ? (total / max) * 100 : 0;
        if (percent >= 85) excellent++;
        else if (percent >= 70) good++;
        else if (percent >= 50) average++;
        else poor++;
      }
    });
    const overallClassChartData = [
      { name: t('excellent'), value: excellent, color: '#22C55E' },
      { name: t('good'), value: good, color: '#3B82F6' },
      { name: t('average'), value: average, color: '#EAB308' },
      { name: t('poor'), value: poor, color: '#EF4444' }
    ];
    return { sectionSummary, subjectPerformance, overallClassChartData };
  };

  // --- Modal Handlers ---
  const handleEditClick = (student) => {
    setSelectedStudent(student);
    setTempMarks(getStudentMarks(student.id));
    setShowGradeModal(true);
  };

  const handleMarkChange = (subject, value) => {
    const maxMarks = currentSubjectsConfig[subject]?.maxMarks;
    let numericValue = value !== '' ? parseInt(value) : '';
    if (numericValue !== '' && (numericValue < 0 || numericValue > maxMarks)) {
      alert(t('marksAlert', subject, maxMarks));
      numericValue = numericValue < 0 ? 0 : maxMarks;
    }
    setTempMarks(prev => ({ ...prev, [subject]: numericValue }));
  };

  const handleSaveGrades = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    try {
      const resultData = {
        id: selectedStudent.id,
        name: selectedStudent.name,
        class: selectedStudent.class,
        section: selectedStudent.section,
        rollNo: selectedStudent.rollNo,
        marks: tempMarks
      };

      try {
        await axios.put(`${API_BASE_URL}/api/exam-reports/result/${selectedStudent.id}`, resultData, { headers: getAuthHeaders() });
      } catch (err) {
        await axios.post(`${API_BASE_URL}/api/exam-reports/result`, resultData, { headers: getAuthHeaders() });
      }

      const resultsRes = await axios.get(`${API_BASE_URL}/api/exam-reports/results`, { headers: getAuthHeaders() });
      setResults(resultsRes.data || []);
      setShowGradeModal(false);
      alert(t('gradesSavedSuccessfully'));
    } catch (err) {
      console.error('Error saving grades:', err);
      console.error('Error response:', err.response?.data);
      alert(t('failedToSaveGrades'));
    }
  };

  // --- Total Marks Modal Handlers ---
  const handleOpenTotalMarksModal = () => {
    setShowTotalMarksModal(true);
  };
  const handleCloseTotalMarksModal = () => {
    setShowTotalMarksModal(false);
  };
  const handleSaveMaxMarks = async (newMaxMarks) => {
    try {
      await Promise.all(Object.keys(newMaxMarks).map(async (subjectName) => {
        const subj = subjects.find(s => s.name === subjectName);
        if (subj && subj.maxMarks !== newMaxMarks[subjectName]) {
          await axios.put(`${API_BASE_URL}/api/subjects/${subj._id}`, { maxMarks: newMaxMarks[subjectName] }, { headers: getAuthHeaders() });
        }
      }));
      const subjectsRes = await axios.get(`${API_BASE_URL}/api/subjects/under-my-admin`, { headers: getAuthHeaders() });
      setSubjects(subjectsRes.data || []);
      alert(t('maxMarksUpdated'));
    } catch (err) {
      alert(t('failedToUpdateMaxMarks'));
    }
  };
  // --- End Total Marks Modal Handlers ---

  const PIE_COLORS = ['#22C55E', '#EAB308', '#EF4444'];
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow-md">
          <p className="text-sm font-semibold">{`${payload[0].name}: ${payload[0].value} ${isEnglish ? 'students' : 'విద్యార్థులు'}`}</p>
          <p className="text-xs text-gray-600">{`Percentage: ${(payload[0].percent * 100).toFixed(2)}%`}</p>
        </div>
      );
    }
    return null;
  };

  if (loading) return <div className="p-8 text-center text-lg">{t('loadingExamData')}</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header and Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 pb-4 border-b border-gray-200 gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 flex items-center gap-3">
          <LayoutList size={24} className="text-purple-600 sm:w-8 sm:h-8 w-6 h-6" />
          {t('gradesAndReports')}
        </h1>
        <div className="flex flex-wrap gap-2 sm:gap-4 w-full sm:w-auto">
          {/* Set Exam Marks button - full width on mobile */}
          <button
            onClick={handleOpenTotalMarksModal}
            className="px-4 py-2 sm:px-5 sm:py-2 rounded-lg font-semibold transition-colors duration-200 bg-blue-500 text-white shadow-md hover:bg-blue-600 flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Settings size={18} className="sm:w-5 sm:h-5 w-4 h-4" />
            <span>{t('setExamMarks')}</span>
          </button>
          {/* Tab buttons - adjust to fit on mobile */}
          <div className="flex gap-2 sm:gap-4 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('grades')}
              className={`px-3 py-1 sm:px-5 sm:py-2 rounded-lg font-semibold transition-colors duration-200 text-sm sm:text-base ${
                activeTab === 'grades'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              } flex-1 sm:flex-none`}
            >
              {t('studentGrades')}
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`px-3 py-1 sm:px-5 sm:py-2 rounded-lg font-semibold transition-colors duration-200 text-sm sm:text-base ${
                activeTab === 'reports'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              } flex-1 sm:flex-none`}
            >
              {t('classReports')}
            </button>
          </div>
        </div>
      </div>
      {/* Student Grades Tab Content */}
      {activeTab === 'grades' && (
        <>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{activeReportClass} {t('studentMarks')}</h2>
          <div className="overflow-x-auto bg-white rounded-lg shadow-md">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('rollNo')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('studentName')}</th>
                  {Object.keys(currentSubjectsConfig).map(subject => (
                    <th key={subject} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{subject}</th>
                  ))}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {studentData.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.rollNo}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{student.name}</td>
                    {Object.keys(currentSubjectsConfig).map(subject => {
                      const marks = getStudentMarks(student.id)[subject];
                      return (
                        <td key={subject} className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {marks !== undefined ? marks : '-'}
                        </td>
                      );
                    })}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      <button
                        onClick={() => handleEditClick(student)}
                        className="flex items-center gap-1 px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                      >
                        <Edit size={14} /> {t('edit')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {/* Reports Tab Content */}
      {activeTab === 'reports' && (
        <>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('classPerformanceReports')}</h2>
          {activeReportClass && (
            <div className="grid grid-cols-1 lg:grid-cols-[57%_43%] gap-8 mt-8">
              {/* Grade 5 Details - 60% width */}
              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <BookA size={22} className="text-orange-600" /> {activeReportClass} {t('details')}
                </h3>
                {getClassReportData(activeReportClass).sectionSummary.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-700 mb-3">{t('sectionSummary')}</h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('section')}</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('totalStudents')}</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('avgPerformance')}</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-green-600"><TrendingUp size={14} className="inline-block mr-1" />{t('good')}</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-yellow-600"><MinusCircle size={14} className="inline-block mr-1" />{t('average')}</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-red-600"><TrendingDown size={14} className="inline-block mr-1" />{t('poor')}</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {getClassReportData(activeReportClass).sectionSummary.map((summary, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{summary.section}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{summary.studentsGraded} / {summary.totalStudents}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{summary.averagePercentage}%</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{summary.good}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{summary.average}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{summary.poor}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {getClassReportData(activeReportClass).subjectPerformance.length > 0 && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-700 mb-3">{t('subjectPerformance')}</h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('subject')}</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-green-600"><TrendingUp size={14} className="inline-block mr-1" />{t('good')}</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-yellow-600"><MinusCircle size={14} className="inline-block mr-1" />{t('average')}</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-red-600"><TrendingDown size={14} className="inline-block mr-1" />{t('poor')}</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('totalGraded')}</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {getClassReportData(activeReportClass).subjectPerformance.map((subj, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{subj.subject}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{subj.good}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{subj.average}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{subj.poor}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{subj.totalGradedStudents}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
              {/* Overall Class Performance - 40% width */}
              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <PieChart size={22} className="text-purple-600" /> {t('overallPerformance')} ({activeReportClass})
                </h3>
                {getClassReportData(activeReportClass).overallClassChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={getClassReportData(activeReportClass).overallClassChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill="#8884d8"
                        label={(entry) => `${entry.name} (${entry.value})`}
                      >
                        {getClassReportData(activeReportClass).overallClassChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center text-gray-500 py-10">
                    {t('noOverallPerformanceData')}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
      {/* Grade Edit Modal */}
      {showGradeModal && selectedStudent && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center p-4 z-50 overflow-auto">
          <div className="relative bg-white rounded-xl shadow-2xl p-8 w-full max-w-2xl transform transition-all duration-300 scale-100 opacity-100">
            <button
              onClick={() => setShowGradeModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <XCircle size={24} />
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-3">
              <GraduationCap className="inline-block mr-2" size={24} />
              {t('editGradesFor')} {selectedStudent.name} ({selectedStudent.rollNo})
            </h2>
            <form onSubmit={handleSaveGrades}>
              <div className="overflow-y-auto max-h-96">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('subject')}</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('maxMarks')}</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('marksScored')}</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {Object.keys(currentSubjectsConfig).map(subject => (
                      <tr key={subject}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{subject}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{currentSubjectsConfig[subject].maxMarks}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <input
                            type="number"
                            value={tempMarks[subject] || ''}
                            onChange={(e) => handleMarkChange(subject, e.target.value)}
                            min="0"
                            max={currentSubjectsConfig[subject].maxMarks}
                            className="w-24 px-2 py-1 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end gap-3 mt-6 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setShowGradeModal(false)}
                  className="px-5 py-2 rounded-lg bg-gray-200 text-gray-800 font-semibold hover:bg-gray-300 transition-colors duration-200"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 transition transform hover:scale-105 shadow-md"
                >
                  {t('saveGrades')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Total Marks Modal */}
      {showTotalMarksModal && (
        <TotalMarksModal
          onClose={handleCloseTotalMarksModal}
          onSaveMarks={handleSaveMaxMarks}
          initialSubjectsConfig={currentSubjectsConfig}
        />
      )}
    </div>
  );
};

export default ExamModule;