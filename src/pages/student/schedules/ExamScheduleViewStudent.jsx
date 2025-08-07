// ExamScheduleViewStudent.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '../../../contexts/LanguageContext'; // Adjust path as needed

// Define all possible individual exam types for consistency
const AllExamTypes = [
  "Formative Assessment 1", "Formative Assessment 2", "Formative Assessment 3",
  "Summative Assessment 1", "Summative Assessment 2", "Summative Assessment 3"
];

// Helper function to categorize and sort schedules
const categorizeAndSortSchedules = (schedules, studentClassId) => {
  const categories = {
    "Formative Assessment": [],
    "Summative Assessment": []
  };

  const filteredByClass = schedules.filter(
    (schedule) => schedule.classId === studentClassId
  );

  filteredByClass.forEach(schedule => {
    if (AllExamTypes.includes(schedule.examType)) {
      if (schedule.examType.includes("Formative Assessment")) {
        categories["Formative Assessment"].push(schedule);
      } else if (schedule.examType.includes("Summative Assessment")) {
        categories["Summative Assessment"].push(schedule);
      }
    }
  });

  Object.values(categories).forEach(categorySchedules => {
    categorySchedules.sort((a, b) => {
      const dateTimeA = new Date(`${a.date}T${a.time}`);
      const dateTimeB = new Date(`${b.date}T${b.time}`);
      return dateTimeA - dateTimeB;
    });
  });

  return categories;
};

// **Language Content Object**
const content = {
  en: {
    examScheduleTitle: 'My Exam Schedules',
    noSchedulesFoundTitle: 'No Exam Schedules Found!',
    noSchedulesFoundMessage: (classId) => `There are no exam schedules available for your class (${classId}) yet.`,
    formativeAssessmentTitle: 'Formative Assessment',
    noFormativeSchedules: 'No available schedules for Formative Assessments in your class.',
    summativeAssessmentTitle: 'Summative Assessment',
    noSummativeSchedules: 'No available schedules for Summative Assessments in your class.',
    loadingMessage: 'Loading exam schedules...',
    errorMessage: 'Failed to process exam schedules for display. Please check data format.',
    tableHeaders: {
      examType: 'Exam Type',
      date: 'Date',
      time: 'Time',
      subject: 'Subject',
    },
  },
  te: {
    examScheduleTitle: 'నా పరీక్షా షెడ్యూల్స్',
    noSchedulesFoundTitle: 'పరీక్షా షెడ్యూల్స్ కనుగొనబడలేదు!',
    noSchedulesFoundMessage: (classId) => `మీ తరగతి (${classId}) కోసం ఎటువంటి పరీక్షా షెడ్యూల్స్ ఇంకా అందుబాటులో లేవు.`,
    formativeAssessmentTitle: 'ఫార్మేటివ్ అసెస్‌మెంట్',
    noFormativeSchedules: 'మీ తరగతిలో ఫార్మేటివ్ అసెస్‌మెంట్ కోసం ఎటువంటి షెడ్యూల్స్ అందుబాటులో లేవు.',
    summativeAssessmentTitle: 'సమ్మేటివ్ అసెస్‌మెంట్',
    noSummativeSchedules: 'మీ తరగతిలో సమ్మేటివ్ అసెస్‌మెంట్ కోసం ఎటువంటి షెడ్యూల్స్ అందుబాటులో లేవు.',
    loadingMessage: 'పరీక్షా షెడ్యూల్స్ లోడ్ అవుతున్నాయి...',
    errorMessage: 'ప్రదర్శన కోసం పరీక్షా షెడ్యూల్స్‌ను ప్రాసెస్ చేయడంలో విఫలమైంది. దయచేసి డేటా ఫార్మాట్‌ను తనిఖీ చేయండి.',
    tableHeaders: {
      examType: 'పరీక్షా రకం',
      date: 'తేదీ',
      time: 'సమయం',
      subject: 'సబ్జెక్ట్',
    },
  },
};


const ExamScheduleViewStudent = ({ adminExamSchedules, studentClassId }) => {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => (isEnglish ? content.en : content.te), [isEnglish]);

  const [categorizedSchedules, setCategorizedSchedules] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    try {
      // Process and categorize the admin exam schedules for the student's class
      const categories = categorizeAndSortSchedules(adminExamSchedules, studentClassId);
      setCategorizedSchedules(categories);
    } catch (err) {
      setError(currentContent.errorMessage);
    } finally {
      setLoading(false);
    }

  }, [adminExamSchedules, studentClassId, currentContent]); // Re-run effect when adminExamSchedules or studentClassId changes

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 text-gray-700">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <p className="mt-3">{currentContent.loadingMessage}</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-red-600 text-center py-8 text-lg font-medium">{error}</div>;
  }

  const hasAnySchedulesForStudentClass = categorizedSchedules && Object.values(categorizedSchedules).some(arr => arr.length > 0);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">{currentContent.examScheduleTitle}</h2>

      {!hasAnySchedulesForStudentClass && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-6 rounded-lg shadow-md" role="alert">
          <p className="font-bold text-lg mb-2">{currentContent.noSchedulesFoundTitle}</p>
          <p>{currentContent.noSchedulesFoundMessage(studentClassId)}</p>
        </div>
      )}

      {/* Formative Assessment Section (Read-Only) */}
      <h3 className="text-xl font-bold text-gray-800 mb-4">{currentContent.formativeAssessmentTitle}</h3>
      {categorizedSchedules && categorizedSchedules["Formative Assessment"].length === 0 ? (
        <div className="bg-gray-50 border-l-4 border-gray-300 text-gray-700 p-4 rounded-md">
          <p>{currentContent.noFormativeSchedules}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg shadow-md">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.examType}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.date}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.time}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.subject}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {categorizedSchedules && categorizedSchedules["Formative Assessment"].map((schedule) => (
                <tr key={schedule.id} className="hover:bg-blue-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{schedule.examType}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{schedule.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{schedule.time}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{schedule.subject}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Summative Assessment Section (Read-Only) */}
      <h3 className="text-xl font-bold text-gray-800 mb-4">{currentContent.summativeAssessmentTitle}</h3>
      {categorizedSchedules && categorizedSchedules["Summative Assessment"].length === 0 ? (
        <div className="bg-gray-50 border-l-4 border-gray-300 text-gray-700 p-4 rounded-md">
          <p>{currentContent.noSummativeSchedules}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg shadow-md">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.examType}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.date}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.time}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.subject}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {categorizedSchedules && categorizedSchedules["Summative Assessment"].map((schedule) => (
                <tr key={schedule.id} className="hover:bg-blue-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{schedule.examType}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{schedule.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{schedule.time}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{schedule.subject}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ExamScheduleViewStudent;