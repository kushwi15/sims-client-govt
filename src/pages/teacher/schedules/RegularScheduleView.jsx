// RegularScheduleView.jsx
import React, { useState, useEffect } from 'react';
import { FiEdit, FiTrash2 } from 'react-icons/fi'; // Icons for edit and delete
import { useLanguage } from '../../../contexts/LanguageContext';

// Define days of the week in order for consistent display
const DaysOfWeekEn = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DaysOfWeekTe = ['సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం', 'ఆదివారం'];

const content = {
  en: {
    mySchedule: 'My Regular Teaching Schedule',
    noSchedulesFound: 'No Regular Schedules Found!',
    noSchedulesMsg: "You currently have no regular teaching schedules. Click 'Create Regular Schedule' above to add one.",
    noClasses: 'No classes scheduled for',
    time: 'Time',
    subject: 'Subject',
    class: 'Class',
    actions: 'Actions',
    edit: 'Edit',
    delete: 'Delete',
    editTitle: 'Edit Regular Schedule',
    deleteTitle: 'Delete Regular Schedule',
    loading: 'Loading your regular schedules...'
  },
  te: {
    mySchedule: 'నా రెగ్యులర్ బోధనా షెడ్యూల్',
    noSchedulesFound: 'రెగ్యులర్ షెడ్యూల్స్ లభ్యం కావు!',
    noSchedulesMsg: "మీకు ప్రస్తుతం రెగ్యులర్ బోధనా షెడ్యూల్స్ లేవు. పైకి 'రెగ్యులర్ షెడ్యూల్ సృష్టించు' క్లిక్ చేయండి.",
    noClasses: 'ఈ రోజుకు తరగతులు లేవు',
    time: 'సమయం',
    subject: 'సబ్జెక్టు',
    class: 'తరగతి',
    actions: 'చర్యలు',
    edit: 'సవరించు',
    delete: 'తొలగించు',
    editTitle: 'రెగ్యులర్ షెడ్యూల్ సవరించు',
    deleteTitle: 'రెగ్యులర్ షెడ్యూల్ తొలగించు',
    loading: 'మీ రెగ్యులర్ షెడ్యూల్స్ లోడ్ అవుతున్నాయి...'
  }
};

const RegularScheduleView = ({ teacherRegularSchedules, onEditRegularSchedule, onDeleteRegularSchedule }) => {
  const { isEnglish } = useLanguage();
  const t = (key) => content[isEnglish ? 'en' : 'te'][key];
  const DaysOfWeek = isEnglish ? DaysOfWeekEn : DaysOfWeekTe;
  const DaysOfWeekRef = DaysOfWeekEn; // For referencing groupedSchedules keys
  const [groupedSchedules, setGroupedSchedules] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    console.log('Processing teacherRegularSchedules:', teacherRegularSchedules);
    
    const grouped = {};
    DaysOfWeekEn.forEach(day => {
      grouped[day] = []; // Initialize all days as empty arrays
    });

    // Ensure teacherRegularSchedules is an array before processing
    if (Array.isArray(teacherRegularSchedules)) {
      console.log('Processing array with length:', teacherRegularSchedules.length);
      
      // Group schedules by day of the week
      teacherRegularSchedules.forEach((schedule, index) => {
        console.log(`Schedule ${index}:`, schedule);
        console.log(`Day of week: ${schedule.dayOfWeek}`);
        
        if (schedule.dayOfWeek && grouped[schedule.dayOfWeek]) {
          grouped[schedule.dayOfWeek].push(schedule);
          console.log(`Added to ${schedule.dayOfWeek}`);
        } else {
          console.warn(`Invalid day of week: ${schedule.dayOfWeek}`);
        }
      });
    } else {
      console.warn('teacherRegularSchedules is not an array:', teacherRegularSchedules);
    }

    // Sort schedules within each day by start time
    Object.keys(grouped).forEach(day => {
      grouped[day].sort((a, b) => {
        const timeA = new Date(`1970/01/01 ${a.startTime}`);
        const timeB = new Date(`1970/01/01 ${b.startTime}`);
        return timeA - timeB;
      });
      console.log(`${day} has ${grouped[day].length} schedules:`, grouped[day]);
    });

    console.log('Final grouped schedules:', grouped);
    setGroupedSchedules(grouped);
    setLoading(false);
  }, [teacherRegularSchedules]); // Re-run effect when teacherRegularSchedules changes

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 text-gray-700">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <p className="mt-3">{t('loading')}</p>
      </div>
    );
  }

  const hasAnyRegularSchedules = Object.values(groupedSchedules).some(arr => arr.length > 0);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">{t('mySchedule')}</h2>
      {!hasAnyRegularSchedules && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-6 rounded-lg shadow-md" role="alert">
          <p className="font-bold text-lg mb-2">{t('noSchedulesFound')}</p>
          <p>{t('noSchedulesMsg')}</p>
        </div>
      )}
      {DaysOfWeek.map((day, idx) => {
        const dayEn = DaysOfWeekEn[idx];
        return (
          <div key={day} className="border border-gray-200 rounded-lg p-6 mb-6">
            <h3 className="text-2xl font-bold text-blue-600 mb-4 border-b border-gray-200 pb-2">{day}</h3>
            {groupedSchedules[dayEn] && groupedSchedules[dayEn].length === 0 ? (
              <div className="bg-gray-50 border-l-4 border-gray-300 text-gray-700 p-4 rounded-md">
                <p className="text-lg">{t('noClasses')} {day}.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg shadow-md">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('time')}</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('subject')}</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('class')}</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {groupedSchedules[dayEn] && groupedSchedules[dayEn].map(schedule => (
                      <tr key={schedule.id} className="hover:bg-blue-50 transition-colors duration-150">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{schedule.startTime} - {schedule.endTime}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{schedule.subject}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{schedule.classId}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => onEditRegularSchedule(schedule)}
                            className="text-blue-600 hover:text-blue-800 mr-4 inline-flex items-center text-sm transition duration-150 ease-in-out transform hover:scale-105 px-2 py-1 border border-blue-600 rounded-md"
                            title={t('editTitle')}
                          >
                            <FiEdit className="mr-1" /> {t('edit')}
                          </button>
                          <button
                            onClick={() => onDeleteRegularSchedule(schedule._id)}
                            className="text-red-600 hover:text-red-800 inline-flex items-center text-sm transition duration-150 ease-in-out transform hover:scale-105 px-2 py-1 border border-red-600 rounded-md"
                            title={t('deleteTitle')}
                          >
                            <FiTrash2 className="mr-1" /> {t('delete')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default RegularScheduleView;
