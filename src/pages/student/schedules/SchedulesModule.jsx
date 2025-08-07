// SchedulesModule.jsx
import React, { useState, useEffect, useMemo } from 'react';
import RegularScheduleViewStudent from './RegularScheduleViewStudent';
import ExamScheduleViewStudent from './ExamScheduleViewStudent';
import { CalendarDays } from 'lucide-react'; // Assuming you're using lucide-react for icons
import { examScheduleAPI } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the useLanguage hook

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

// **Language Content Object**
const content = {
  en: {
    tabs: ["Regular Schedule", "Exam Schedule"],
    title: "Class & Exam Schedules",
    loadingExamSchedules: "Loading exam schedules...",
    fetchError: "Failed to fetch exam schedules",
    generalErrorTitle: "Error!",
  },
  te: {
    tabs: ["రెగ్యులర్ షెడ్యూల్", "పరీక్షా షెడ్యూల్"],
    title: "తరగతి & పరీక్షా షెడ్యూల్స్",
    loadingExamSchedules: "పరీక్షా షెడ్యూల్స్ లోడ్ అవుతున్నాయి...",
    fetchError: "పరీక్షా షెడ్యూల్స్ పొందటంలో విఫలమైంది",
    generalErrorTitle: "లోపం!",
  },
};

const SchedulesModule = () => {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => (isEnglish ? content.en : content.te), [isEnglish]);

  // Define tabs for the student panel using English keys for state management
  const tabKeys = ["Regular Schedule", "Exam Schedule"];
  const [activeTab, setActiveTab] = useState(tabKeys[0]); // Default to "Regular Schedule"

  // Get current user from auth context
  const { user } = useAuth();

  // State for exam schedules data
  const [adminExamSchedules, setAdminExamSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get current student's class from user profile - use class_id field
  const studentClassId = user?.profile?.class_id || '';

  // Fetch exam schedules from backend
  const fetchExamSchedules = async () => {
    try {
      setLoading(true);
      setError(null);

      // Use the examScheduleAPI service
      const response = await examScheduleAPI.getAllExamSchedules();

      let examSchedulesData = [];
      if (response && response.data) {
        if (response.data.success && response.data.data && Array.isArray(response.data.data)) {
          examSchedulesData = response.data.data;
        } else if (Array.isArray(response.data)) {
          examSchedulesData = response.data;
        } else if (response.data.schedules && Array.isArray(response.data.schedules)) {
          examSchedulesData = response.data.schedules;
        }
      }

      // If no data found, try direct API call as fallback
      if (examSchedulesData.length === 0) {
        try {
          const token = JSON.parse(localStorage.getItem('authToken'));
          const directResponse = await fetch(`${API_BASE_URL}/api/exam-schedule`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          const directData = await directResponse.json();

          if (directData.success && directData.data && Array.isArray(directData.data)) {
            examSchedulesData = directData.data;
          } else if (Array.isArray(directData)) {
            examSchedulesData = directData;
          }
        } catch (directError) {
          console.error('Direct exam API call also failed:', directError);
        }
      }

      if (examSchedulesData.length > 0) {
        // Transform the exam schedule data to match the expected format
        const transformedSchedules = examSchedulesData.flatMap(schedule =>
          schedule.subjectSlots.map(slot => ({
            id: `${schedule._id}_${slot.subject}`,
            classId: schedule.classId,
            examType: schedule.examType,
            date: slot.date,
            time: slot.time,
            subject: slot.subject
          }))
        );

        setAdminExamSchedules(transformedSchedules);
      } else {
        setAdminExamSchedules([]);
      }
    } catch (err) {
      setError(currentContent.fetchError);
      setAdminExamSchedules([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when component mounts or tab changes
  useEffect(() => {
    if (activeTab === "Exam Schedule") {
      fetchExamSchedules();
    }
  }, [activeTab, user, studentClassId, currentContent]);

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      <div className="flex items-center gap-3">
        <CalendarDays size={32} className="text-blue-600" />
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          {currentContent.title}
        </h1>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-gray-200 mb-6 sticky top-0 bg-gray-50 z-10 p-1 -mx-6 w-[calc(100%+3rem)]">
        {tabKeys.map((tabKey, index) => (
          <button
            key={tabKey}
            onClick={() => setActiveTab(tabKey)}
            className={`px-4 py-2 font-medium rounded-t-lg transition duration-200 ease-in-out text-sm md:text-base
              ${activeTab === tabKey
                ? 'text-blue-600 border-b-2 border-blue-600 bg-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
          >
            {currentContent.tabs[index]}
          </button>
        ))}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 text-red-700 p-4 rounded-lg shadow-md" role="alert">
          <p className="font-bold text-lg mb-2">{currentContent.generalErrorTitle}</p>
          <p>{error}</p>
        </div>
      )}

      {/* Loading State - only show for exam schedules */}
      {loading && activeTab === "Exam Schedule" && (
        <div className="flex flex-col justify-center items-center h-64 text-gray-700">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-3">{currentContent.loadingExamSchedules}</p>
        </div>
      )}

      {/* Tab Content Area */}
      <div className="bg-white rounded-lg shadow p-6 min-h-[400px]">
        {activeTab === "Regular Schedule" && (
          <RegularScheduleViewStudent />
        )}
        {activeTab === "Exam Schedule" && !loading && (
          <ExamScheduleViewStudent
            adminExamSchedules={adminExamSchedules}
            studentClassId={studentClassId}
          />
        )}
      </div>
    </div>
  );
};

export default SchedulesModule;