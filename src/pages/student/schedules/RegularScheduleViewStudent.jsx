// RegularScheduleViewStudent.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { teacherScheduleAPI } from '../../../services/api';
import { useLanguage } from '../../../contexts/LanguageContext'; // Adjust path as needed

// **Language Content Object**
const content = {
  en: {
    daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    regularScheduleTitle: 'My Regular Class Schedule',
    noSchedulesFoundTitle: 'No Regular Schedules Found!',
    noSchedulesFoundMessage: 'There are no regular class schedules available for your enrolled classes.',
    loadingMessage: 'Loading your regular schedules...',
    errorMessageTitle: 'Error Loading Schedules',
    errorMessageContent: 'Failed to load schedules. Please try again.',
    noClassesMessage: (day) => `No classes scheduled for ${day}.`,
    tableHeaders: {
      time: 'Time',
      subject: 'Subject',
      class: 'Class',
    },
  },
  te: {
    daysOfWeek: ['సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం', 'ఆదివారం'],
    regularScheduleTitle: 'నా రెగ్యులర్ క్లాస్ షెడ్యూల్',
    noSchedulesFoundTitle: 'రెగ్యులర్ షెడ్యూల్స్ కనుగొనబడలేదు!',
    noSchedulesFoundMessage: 'మీరు నమోదు చేసుకున్న తరగతులకు రెగ్యులర్ క్లాస్ షెడ్యూల్స్ అందుబాటులో లేవు.',
    loadingMessage: 'మీ రెగ్యులర్ షెడ్యూల్స్ లోడ్ అవుతున్నాయి...',
    errorMessageTitle: 'షెడ్యూల్స్ లోడ్ చేయడంలో లోపం',
    errorMessageContent: 'షెడ్యూల్స్ లోడ్ చేయడంలో విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    noClassesMessage: (day) => `${day} నాడు క్లాసులు షెడ్యూల్ చేయబడలేదు.`,
    tableHeaders: {
      time: 'సమయం',
      subject: 'సబ్జెక్ట్',
      class: 'తరగతి',
    },
  },
};

const RegularScheduleViewStudent = () => {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => (isEnglish ? content.en : content.te), [isEnglish]);
  const englishDays = content.en.daysOfWeek; // Use English days for grouping logic

  const [groupedSchedules, setGroupedSchedules] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get user_id from localStorage userprofile
        const userProfile = JSON.parse(localStorage.getItem('userprofile'));
        const userId = userProfile?.user_id;

        if (!userId) {
          setError('User information not available. Please log in again.');
          setLoading(false);
          return;
        }

        const response = await teacherScheduleAPI.getScheduleByStudent(userId);
        const schedules = response.data || [];

        // Group schedules by day of the week
        const grouped = {};
        englishDays.forEach(day => {
          grouped[day] = []; // Initialize all days as empty arrays
        });

        schedules.forEach(schedule => {
          if (grouped[schedule.dayOfWeek]) {
            grouped[schedule.dayOfWeek].push(schedule);
          }
        });

        // Sort schedules within each day by start time
        Object.values(grouped).forEach(daySchedules => {
          daySchedules.sort((a, b) => {
            const timeA = new Date(`1970/01/01 ${a.startTime}`);
            const timeB = new Date(`1970/01/01 ${b.startTime}`);
            return timeA - timeB;
          });
        });

        setGroupedSchedules(grouped);
        setLoading(false);
      } catch (err) {
        setError(currentContent.errorMessageContent);
        setLoading(false);
      }
    };

    fetchSchedules();
  }, [currentContent]); // Dependency array includes currentContent to re-fetch on language change

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 text-gray-700">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <p className="mt-3">{currentContent.loadingMessage}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 text-red-800 p-6 rounded-lg shadow-md" role="alert">
        <p className="font-bold text-lg mb-2">{currentContent.errorMessageTitle}</p>
        <p>{error}</p>
      </div>
    );
  }

  const hasAnyRegularSchedules = Object.values(groupedSchedules).some(arr => arr.length > 0);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">{currentContent.regularScheduleTitle}</h2>

      {!hasAnyRegularSchedules && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-6 rounded-lg shadow-md" role="alert">
          <p className="font-bold text-lg mb-2">{currentContent.noSchedulesFoundTitle}</p>
          <p>{currentContent.noSchedulesFoundMessage}</p>
        </div>
      )}

      {englishDays.map((day, index) => (
        <div key={day}>
          <h3 className="text-xl font-bold text-gray-800 mb-4">{currentContent.daysOfWeek[index]}</h3>
          {groupedSchedules[day].length === 0 ? (
            <div className="bg-gray-50 border-l-4 border-gray-300 text-gray-700 p-4 rounded-md">
              <p>{currentContent.noClassesMessage(currentContent.daysOfWeek[index])}</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg shadow-md">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.time}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.subject}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{currentContent.tableHeaders.class}</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {groupedSchedules[day].map(schedule => (
                    <tr key={schedule._id} className="hover:bg-blue-50 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{schedule.startTime} - {schedule.endTime}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{schedule.subject}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{schedule.classId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default RegularScheduleViewStudent;