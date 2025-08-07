import React, { useState, useEffect } from 'react';
import RegularScheduleView from './RegularScheduleView';
import ExamScheduleViewTeacher from './ExamScheduleViewTeacher';
import CreateRegularScheduleModal from './CreateRegularScheduleModal';
import { FiPlus } from 'react-icons/fi';
import { CalendarDays } from 'lucide-react';
import { teacherScheduleAPI, examScheduleAPI } from '../../../services/api';
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the useLanguage hook

const SchedulesModule = () => {
  const { isEnglish } = useLanguage();
  const content = {
    en: {
      userProfileNotFound: 'User profile not found. Please log in again.',
      classExamSchedules: 'Class & Exam Schedules',
      createRegularSchedule: 'Create Regular Schedule',
      regularSchedule: 'Regular Schedule',
      examSchedule: 'Exam Schedule',
      loading: 'Loading...',
      failedToFetchSchedules: 'Failed to fetch schedules',
      noTeacherIdFound: 'No teacher ID found',
      deleteConfirm: 'Are you sure you want to delete this schedule?',
      atLeastOneSlot: 'At least one subject slot is required.',
      allFieldsRequired: 'All fields are required: Day of Week, Class, Subject, Start Time, End Time',
      failedToUpdate: 'Failed to update schedule',
      failedToCreate: 'Failed to create schedule',
      failedToDelete: 'Failed to delete schedule',
    },
    te: {
      userProfileNotFound: 'వినియోగదారు ప్రొఫైల్ కనుగొనబడలేదు. దయచేసి మళ్లీ లాగిన్ చేయండి.',
      classExamSchedules: 'తరగతి & పరీక్ష షెడ్యూల్స్',
      createRegularSchedule: 'రెగ్యులర్ షెడ్యూల్‌ను సృష్టించండి',
      regularSchedule: 'రెగ్యులర్ షెడ్యూల్',
      examSchedule: 'పరీక్ష షెడ్యూల్',
      loading: 'లోడ్ అవుతోంది...',
      failedToFetchSchedules: 'షెడ్యూల్‌లను పొందడంలో విఫలమైంది',
      noTeacherIdFound: 'ఉపాధ్యాయ ఐడి కనుగొనబడలేదు',
      deleteConfirm: 'మీరు ఈ షెడ్యూల్‌ను తొలగించాలనుకుంటున్నారా?',
      atLeastOneSlot: 'కనీసం ఒక సబ్జెక్ట్ స్లాట్ అవసరం.',
      allFieldsRequired: 'అన్ని ఫీల్డ్‌లు అవసరం: వారపు రోజు, తరగతి, సబ్జెక్టు, ప్రారంభ సమయం, ముగింపు సమయం',
      failedToUpdate: 'షెడ్యూల్‌ను నవీకరించడంలో విఫలమైంది',
      failedToCreate: 'షెడ్యూల్‌ను సృష్టించడంలో విఫలమైంది',
      failedToDelete: 'షెడ్యూల్‌ను తొలగించడంలో విఫలమైంది',
    },
  };

  const t = (key) => content[isEnglish ? 'en' : 'te'][key];

  const userprofileval = JSON.parse(localStorage.getItem('userprofile'));
  const TABS = [t('regularSchedule'), t('examSchedule')];
  const CURRENT_TEACHER_ID = userprofileval?.user_id;

  if (!userprofileval || !CURRENT_TEACHER_ID) {
    return (
      <div className="px-0 sm:px-4 lg:px-6 py-4 space-y-6">
        <div className="text-center text-red-500">
          {t('userProfileNotFound')}
        </div>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [teacherRegularSchedules, setTeacherRegularSchedules] = useState([]);
  const [adminExamSchedules, setAdminExamSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Function to fetch regular schedules
  const fetchRegularSchedules = () => {
    setLoading(true);
    setError(null);

    if (!CURRENT_TEACHER_ID) {
      console.error(t('noTeacherIdFound'));
      setError(t('noTeacherIdFound'));
      setLoading(false);
      return;
    }

    teacherScheduleAPI.getScheduleByTeacher(CURRENT_TEACHER_ID)
      .then(response => {
        if (Array.isArray(response.data)) {
          setTeacherRegularSchedules(response.data);
        } else {
          console.error('Expected array but got:', response.data);
          setTeacherRegularSchedules([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching schedules:', err);
        setError(t('failedToFetchSchedules'));
        setTeacherRegularSchedules([]);
        setLoading(false);
      });
  };

  // Function to fetch exam schedules
  const fetchExamSchedules = () => {
    setLoading(true);
    examScheduleAPI.getAllExamSchedules()
      .then(response => {
        if (response.data.success) {
          const flat = response.data.data.flatMap(sch =>
            sch.subjectSlots.map(slot => ({
              id: sch._id,
              classId: sch.classId,
              examType: sch.examType,
              date: slot.date,
              time: slot.time,
              subject: slot.subject
            }))
          );
          setAdminExamSchedules(flat);
        } else {
          setAdminExamSchedules([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching exam schedules:', err);
        setError(t('failedToFetchSchedules'));
        setLoading(false);
      });
  };

  useEffect(() => {
    if (activeTab === TABS[0]) {
      fetchRegularSchedules();
    }
  }, [activeTab, CURRENT_TEACHER_ID, isEnglish]);

  useEffect(() => {
    if (activeTab === TABS[1]) {
      fetchExamSchedules();
    }
  }, [activeTab, isEnglish]);

  const handleCreateOrEditSchedule = (schedule = null) => {
    setEditingSchedule(schedule);
    setShowCreateModal(true);
  };

  const handleSaveSchedule = (scheduleData) => {
    setLoading(true);
    setError(null);

    const firstSlot = scheduleData.subjectSlots[0];
    if (!firstSlot) {
      setError(t('atLeastOneSlot'));
      setLoading(false);
      return;
    }

    if (!scheduleData.weekDay || !scheduleData.classId || !firstSlot.subject || !firstSlot.startTime || !firstSlot.endTime) {
      setError(t('allFieldsRequired'));
      setLoading(false);
      return;
    }

    const payload = {
      teacherId: CURRENT_TEACHER_ID,
      dayOfWeek: scheduleData.weekDay,
      classId: scheduleData.classId,
      subject: firstSlot.subject,
      startTime: firstSlot.startTime,
      endTime: firstSlot.endTime,
    };

    if (editingSchedule) {
      teacherScheduleAPI.updateTeacherSchedule(editingSchedule._id, payload)
        .then(() => {
          setShowCreateModal(false);
          setEditingSchedule(null);
          fetchRegularSchedules();
        })
        .catch((err) => {
          console.error('Error updating schedule:', err);
          const errorMessage = err.response?.data?.error || t('failedToUpdate');
          setError(errorMessage);
          setLoading(false);
        });
    } else {
      teacherScheduleAPI.createTeacherSchedule(payload)
        .then(() => {
          setShowCreateModal(false);
          setEditingSchedule(null);
          fetchRegularSchedules();
        })
        .catch((err) => {
          console.error('Error creating schedule:', err);
          const errorMessage = err.response?.data?.error || t('failedToCreate');
          setError(errorMessage);
          setLoading(false);
        });
    }
  };

  const handleDeleteSchedule = (scheduleId) => {
    if (window.confirm(t('deleteConfirm'))) {
      setLoading(true);
      setError(null);

      teacherScheduleAPI.deleteTeacherSchedule(scheduleId)
        .then(() => {
          fetchRegularSchedules();
        })
        .catch((err) => {
          console.error('Error deleting schedule:', err);
          setError(t('failedToDelete'));
          setLoading(false);
        });
    }
  };

  const currentTeacherSchedules = teacherRegularSchedules;

  return (
    <div className="px-0 sm:px-4 lg:px-6 py-4 space-y-6">
      {/* Header Section */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <CalendarDays size={32} className="text-blue-600" />
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {t('classExamSchedules')}
          </h1>
        </div>
        {activeTab === TABS[0] && (
          <button
            onClick={() => handleCreateOrEditSchedule()}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            aria-label={t('createRegularSchedule')}
          >
            <FiPlus size={18} />
            <span>{t('createRegularSchedule')}</span>
          </button>
        )}
      </header>

      {/* Tab Navigation */}
      <nav className="sticky top-0 z-10 bg-white border-b border-gray-200 -mx-4 sm:-mx-6 px-4 sm:px-6">
        <div className="flex space-x-1">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-medium relative transition-colors duration-200
                ${
                activeTab === tab
                  ? 'text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="bg-white rounded-lg shadow p-6 min-h-[400px]">
        {loading ? (
          <div className="text-center text-gray-500">{t('loading')}</div>
        ) : error ? (
          <div className="text-center text-red-500">{error}</div>
        ) : activeTab === TABS[0] ? (
          <RegularScheduleView
            teacherRegularSchedules={currentTeacherSchedules}
            onEditRegularSchedule={handleCreateOrEditSchedule}
            onDeleteRegularSchedule={handleDeleteSchedule}
          />
        ) : (
          <ExamScheduleViewTeacher
            adminExamSchedules={adminExamSchedules}
          />
        )}
      </main>

      {/* Modal */}
      {showCreateModal && (
        <CreateRegularScheduleModal
          initialData={editingSchedule}
          onClose={() => {
            setShowCreateModal(false);
            setEditingSchedule(null);
          }}
          onSave={handleSaveSchedule}
          classTabs={Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`)}
        />
      )}
    </div>
  );
};

export default SchedulesModule;