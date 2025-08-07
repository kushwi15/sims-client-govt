// src/routes/StudentRouter.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import SIMSLogo from '../assets/sims-logo.png';
import StudentMenu, { menuItems } from '../pages/student/components/Menu'; // Import menuItems
import Navbar from '../pages/student/components/Navbar';
import StudentPage from '../pages/student/studentpage/StudentPage';
import ProfileModule from '../pages/student/profile/ProfileModule';
import DiaryModule from '../pages/student/diary/DiaryModule'
import ExamModule from '../pages/student/exams/ExamModule';
import SchedulesModule from '../pages/student/schedules/SchedulesModule';
import AssignmentModule from '../pages/student/assignments/AssignmentModule'
import AssignmentSubmission from '../pages/student/assignments/AssignmentSubmission';
import LibraryModule from '../pages/student/library/LibraryModule';
import AttendanceModule from '../pages/student/attendance/AttendanceModule';
import EventModule from '../pages/student/events/EventModule';
import MessageModule from '../pages/student/messages/MessageModule';
import AnnouncementModule from '../pages/student/announcements/AnnouncementModule';
import AnnouncementOverviewModal from '../pages/student/announcements/AnnouncementOverviewModal';
import HelpModule from '../pages/student/help/HelpModule';
import { MessageProvider } from '../pages/student/messages/MessageProvider';
import AnnouncementProvider from '../pages/student/announcements/AnnouncementProvider';
import { ProfileProvider } from '../pages/student/profile/ProfileContext';
import AboutUs from '../pages/AboutUs';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import { LanguageProvider, useLanguage } from '../contexts/LanguageContext';

const NoPageFound = ({ query }) => {
  const { isEnglish } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center h-full text-gray-600">
      <h2 className="text-2xl font-bold mb-2">{isEnglish ? "No Page Found" : "పేజీ కనుగొనబడలేదు"}</h2>
      <p className="text-lg">{isEnglish ? "Your search for " : "మీ శోధన "}"<span className="font-semibold text-blue-600">{query}</span>"{isEnglish ? " did not match any pages." : " ఏ పేజీలకు సరిపోలలేదు."}</p>
      <p className="text-md mt-2">{isEnglish ? "Redirecting to the previous page..." : "మునుపటి పేజీకి దారి మళ్ళించబడుతోంది..."}</p>
    </div>
  );
};

function StudentRouterContent() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showNoPageFound, setShowNoPageFound] = useState(false);
  const [lastSearchQuery, setLastSearchQuery] = useState('');
  const [lastVisitedPath, setLastVisitedPath] = useState('/student');
  const { isEnglish } = useLanguage();

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!showNoPageFound) {
      setLastVisitedPath(location.pathname);
    }
  }, [location.pathname, showNoPageFound]);

  useEffect(() => {
    let timer;
    if (showNoPageFound) {
      timer = setTimeout(() => {
        setShowNoPageFound(false);
        navigate(lastVisitedPath);
      }, 2000);
    }
    return () => clearTimeout(timer);
  }, [showNoPageFound, navigate, lastVisitedPath]);

  const handleSearchNavigate = (query) => {
    setShowNoPageFound(false);
    setLastSearchQuery('');
    const lowerCaseQuery = query.toLowerCase().trim();

    if (!lowerCaseQuery) {
      navigate('/student');
      return;
    }

    let foundMatch = false;
    const allMenuItems = menuItems.flatMap(group => group.items);

    for (const item of allMenuItems) {
      const labelToSearch = isEnglish ? item.label_en : item.label_te;
      const allSearchableTerms = [
        labelToSearch.toLowerCase(),
        ...(item.keywords || []).map(k => k.toLowerCase())
      ];

      if (allSearchableTerms.some(term => term.includes(lowerCaseQuery))) {
        navigate(item.href);
        foundMatch = true;
        break;
      }
    }

    if (!foundMatch) {
      setShowNoPageFound(true);
      setLastSearchQuery(query);
    }
  };

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-gray-50">
      <StudentMenu isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AnnouncementProvider>
          <MessageProvider>
            <Navbar
              isMobileMenuOpen={isMobileMenuOpen}
              setIsMobileMenuOpen={setIsMobileMenuOpen}
              onSearchNavigate={handleSearchNavigate}
            />
            <main className="flex-1 overflow-y-auto p-4 lg:p-6">
              {showNoPageFound ? (
                <NoPageFound query={lastSearchQuery} />
              ) : (
                <Routes>
                  <Route path="/" element={<StudentPage />} />
                  <Route path="/profile" element={<ProfileModule />} />
                  <Route path="/diary" element={<DiaryModule />} />
                  <Route path="/exams" element={<ExamModule />} />
                  <Route path="/schedules" element={<SchedulesModule />} />
                  <Route path="/assignments" element={<AssignmentModule />} />
                  <Route path="/submit-assignment/:assignmentId" element={<AssignmentSubmission />} />
                  <Route path="/library" element={<LibraryModule />} />
                  <Route path="/attendance" element={<AttendanceModule />} />
                  <Route path="/messages" element={<MessageModule />} />
                  <Route path="/events" element={<EventModule />} />
                  <Route path="/announcements" element={<AnnouncementModule />} />
                  <Route path="/announcements/overview" element={<AnnouncementOverviewModal />} />
                  <Route path="/help" element={<HelpModule />} />
                  <Route path="/aboutus" element={<AboutUs />} />
                  <Route path="/privacypolicy" element={<PrivacyPolicy />} />
                </Routes>
              )}
            </main>
          </MessageProvider>
        </AnnouncementProvider>
      </div>
    </div>
  );
}

function StudentRouter() {
  return (
    <ProfileProvider>
      <LanguageProvider>
        <StudentRouterContent />
      </LanguageProvider>
    </ProfileProvider>
  );
}

export default StudentRouter;