// src/routes/ParentRouter.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import SIMSLogo from '../assets/sims-logo.png';
import ParentMenu, { menuItems } from '../pages/parent/components/Menu';
import Navbar from '../pages/parent/components/Navbar';
import ParentPage from '../pages/parent/parentpage/ParentPage';
import ProfileModule from '../pages/parent/profile/ProfileModule';
import MyChildrenModule from '../pages/parent/mychildren/MyChildrenModule';
import FeeModule from '../pages/parent/fee/FeeModule';
import DiaryModule from '../pages/parent/diary/DiaryModule'
import ExamModule from '../pages/parent/exams/ExamModule';
import AttendanceModule from '../pages/parent/attendance/AttendanceModule';
import EventModule from '../pages/parent/events/EventModule';
import MessageModule from '../pages/parent/messages/MessageModule';
import AnnouncementModule from '../pages/parent/announcements/AnnouncementModule';
import AnnouncementOverviewModal from '../pages/parent/announcements/AnnouncementOverviewModal';
import HelpModule from '../pages/parent/help/HelpModule';
import { MessageProvider } from '../pages/parent/messages/MessageProvider';
import AnnouncementProvider from '../pages/parent/announcements/AnnouncementProvider';
import { ProfileProvider } from '../pages/parent/profile/ProfileContext';
import AboutUs from '../pages/AboutUs';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import LeavesModule from '../pages/parent/leaves/LeaveModule';
import { LanguageProvider, useLanguage } from '../contexts/LanguageContext';

const NoPageFound = ({ query }) => {
  const { isEnglish } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center h-full text-gray-600">
      <h2 className="text-2xl font-bold mb-2">{isEnglish ? "No Page Found" : "పేజీ కనుగొనబడలేదు"}</h2>
      <p className="text-lg">{isEnglish ? "Your search for " : "మీ శోధన "}<span className="font-semibold text-blue-600">{query}</span>"{isEnglish ? " did not match any pages." : " ఏ పేజీలకు సరిపోలలేదు."}</p>
      <p className="text-md mt-2">{isEnglish ? "Redirecting to the previous page..." : "మునుపటి పేజీకి దారి మళ్ళించబడుతోంది..."}</p>
    </div>
  );
};

function ParentRouterContent() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showNoPageFound, setShowNoPageFound] = useState(false);
  const [lastSearchQuery, setLastSearchQuery] = useState('');
  const [lastVisitedPath, setLastVisitedPath] = useState('/parent');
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
      navigate('/parent');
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
      <ParentMenu isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />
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
                  <Route path="/" element={<ParentPage />} />
                  <Route path="/profile" element={<ProfileModule />} />
                  <Route path="/mychildren" element={<MyChildrenModule />} />
                  <Route path="/fee" element={<FeeModule />} />
                  <Route path="/diary" element={<DiaryModule />} />
                  <Route path="/exams" element={<ExamModule />} />
                  <Route path="/attendance" element={<AttendanceModule />} />
                  <Route path="/leaves" element={<LeavesModule />} />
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

function ParentRouter() {
  return (
    <ProfileProvider>
      <LanguageProvider>
        <ParentRouterContent />
      </LanguageProvider>
    </ProfileProvider>
  );
}

export default ParentRouter;