// AdminRouter.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import SIMSLogo from '../assets/sims-logo.png';
import Menu, { menuItems } from '../pages/admin/components/Menu';
import Navbar from '../pages/admin/components/Navbar';
import AdminPage from '../pages/admin/adminpage/AdminPage';
import ProfileModule from '../pages/admin/profile/ProfileModule';
import AdmissionModule from '../pages/admin/admissions/AdmissionModule';
import StudentModule from '../pages/admin/students/StudentModule';
import TeacherModule from '../pages/admin/teachers/TeacherModule';
import ParentModule from '../pages/admin/parents/ParentModule';
import FeeModule from '../pages/admin/fee/FeeModule';
import BankModule from '../pages/admin/bankaccount/BankModule';
import SubjectModule from '../pages/admin/subjects/SubjectModule';
import ClassModule from '../pages/admin/classes/ClassModule';
import ExamModule from '../pages/admin/exams/ExamModule';
import SchedulesModule from '../pages/admin/schedules/SchedulesModule';
import AssignmentModule from '../pages/admin/assignments/AssignmentModule';
import LibraryModule from '../pages/admin/library/LibraryModule';
import ResultsModule from '../pages/admin/results/ResultsModule';
import AttendanceModule from '../pages/admin/attendance/AttendanceModule';
import LeaveModule from '../pages/admin/leaves/LeaveModule';
import EventModule from '../pages/admin/events/EventModule';
import MessageModule from '../pages/admin/messages/MessageModule';
import AnnouncementModule from '../pages/admin/announcements/AnnouncementModule';
import AnnouncementOverviewModal from '../pages/admin/announcements/AnnouncementOverviewModal';
import HelpModule from '../pages/admin/help/HelpModule';
import { MessageProvider } from '../pages/admin/messages/MessageProvider';
import AnnouncementProvider from '../pages/admin/announcements/AnnouncementProvider';
import { ProfileProvider } from '../pages/admin/profile/ProfileContext';
import AboutUs from '../pages/AboutUs';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import { LanguageProvider, useLanguage } from '../contexts/LanguageContext'; // Import the new provider and hook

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

function AdminRouterContent() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showNoPageFound, setShowNoPageFound] = useState(false);
  const [lastSearchQuery, setLastSearchQuery] = useState('');
  const [lastVisitedPath, setLastVisitedPath] = useState('/admin');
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
      navigate('/admin');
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
      <Menu isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />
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
                  <Route path="/" element={<AdminPage />} />
                  <Route path="/profile" element={<ProfileModule />} />
                  <Route path="/admissions" element={<AdmissionModule />} />
                  <Route path="/students" element={<StudentModule />} />
                  <Route path="/teachers" element={<TeacherModule />} />
                  <Route path="/parents" element={<ParentModule />} />
                  <Route path="/fee" element={<FeeModule />} />
                  <Route path="/bank" element={<BankModule />} />
                  <Route path="/subjects" element={<SubjectModule />} />
                  <Route path="/classes" element={<ClassModule />} />
                  <Route path="/exams" element={<ExamModule />} />
                  <Route path="/schedules" element={<SchedulesModule />} />
                  <Route path="/assignments" element={<AssignmentModule />} />
                  <Route path="/library" element={<LibraryModule />} />
                  <Route path="/results" element={<ResultsModule />} />
                  <Route path="/attendance" element={<AttendanceModule />} />
                  <Route path="/leaves" element={<LeaveModule />} />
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

function AdminRouter() {
  return (
    <ProfileProvider>
      <LanguageProvider>
        <AdminRouterContent />
      </LanguageProvider>
    </ProfileProvider>
  );
}

export default AdminRouter;