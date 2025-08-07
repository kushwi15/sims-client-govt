import { useState, useEffect, useMemo } from "react";
import { role } from "../profile/ProfileContext";
import { Link, useLocation } from "react-router-dom";
import SIMSLogo from '../../../assets/sims-logo.png';
import {
  FaSchool, FaChalkboardTeacher, FaUserGraduate, FaUsers, FaJournalWhills,
  FaClipboardList, FaRegCalendarAlt, FaClipboardCheck, FaDesktop, FaChartBar, FaUserCheck,
  FaCalendarCheck, FaComments, FaBullhorn, FaQuestionCircle, FaBookOpen,
  FaTimes, FaBars, FaCalendarAlt
} from "react-icons/fa";
import { useLanguage } from '../../../contexts/LanguageContext';

// Define your menu items with ABSOLUTE paths and multiple languages
export const menuItems = [
  {
    items: [
      { icon: FaSchool, label_en: "Home", label_te: "హోమ్", href: "/teacher", visible: ["admin", "teacher", "student", "parent"], keywords: ["dashboard", "overview"] },
      { icon: FaUserGraduate, label_en: "Students", label_te: "విద్యార్థులు", href: "/teacher/students", visible: ["admin", "teacher"], keywords: ["pupils", "enrollment"] },
      { icon: FaUsers, label_en: "Parents", label_te: "తల్లిదండ్రులు", href: "/teacher/parents", visible: ["admin", "teacher"], keywords: ["guardians"] },
      { icon: FaBookOpen, label_en: "My Classes", label_te: "నా తరగతులు", href: "/teacher/myclasses", visible: ["admin", "teacher", "student", "parent"], keywords: ["courses", "subjects"] },
      { icon: FaJournalWhills, label_en: "Diary", label_te: "డైరీ", href: "/teacher/diary", visible: ["admin", "teacher", "student", "parent"], keywords: ["notes", "daily log"] },
      { icon: FaClipboardList, label_en: "Exam Reports", label_te: "పరీక్ష నివేదికలు", href: "/teacher/exams", visible: ["admin", "teacher", "student", "parent"], keywords: ["grades", "tests", "results"] },
      { icon: FaRegCalendarAlt, label_en: "Schedules", label_te: "షెడ్యూల్స్", href: "/teacher/schedules", visible: ["admin", "teacher", "student", "parent"], keywords: ["timetable", "calendar"] },
      { icon: FaClipboardCheck, label_en: "Assignments", label_te: "అసైన్‌మెంట్లు", href: "/teacher/assignments", visible: ["admin", "teacher", "student", "parent"], keywords: ["homework", "tasks"] },
      { icon: FaDesktop, label_en: "Library", label_te: "గ్రంథాలయం", href: "/teacher/library", visible: ["admin", "teacher", "student", "parent"], keywords: ["books", "resources"] },
      { icon: FaUserCheck, label_en: "Attendance", label_te: "హాజరు", href: "/teacher/attendance", visible: ["admin", "teacher", "student", "parent"], keywords: ["presence", "absent"] },
      { icon: FaCalendarAlt, label_en: "Leaves", label_te: "సెలవులు", href: "/teacher/leaves", visible: ["admin", "teacher", "student", "parent"], keywords: ["absences", "vacation", "holiday"] },
      { icon: FaCalendarCheck, label_en: "Events", label_te: "ఈవెంట్‌లు", href: "/teacher/events", visible: ["admin", "teacher", "student", "parent"], keywords: ["school events", "calendar"] },
      { icon: FaComments, label_en: "Messages", label_te: "సందేశాలు", href: "/teacher/messages", visible: ["admin", "teacher", "student", "parent"], keywords: ["chat", "communication", "inbox"] },
      { icon: FaBullhorn, label_en: "Announcements", label_te: "ప్రకటనలు", href: "/teacher/announcements", visible: ["admin", "teacher", "student", "parent"], keywords: ["notices", "updates"] },
      { icon: FaQuestionCircle, label_en: "Help", label_te: "సహాయం", href: "/teacher/help", visible: ["admin", "teacher", "student", "parent"], keywords: ["support", "faq"] },
    ],
  },
];

const Menu = ({ isMobileMenuOpen, setIsMobileMenuOpen }) => {
  const location = useLocation();
  const [isDesktopMenuCollapsed, setIsDesktopMenuCollapsed] = useState(false);
  const { isEnglish } = useLanguage();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location, setIsMobileMenuOpen]);

  const toggleDesktopMenu = () => {
    setIsDesktopMenuCollapsed(!isDesktopMenuCollapsed);
  };

  const getLabel = (item) => useMemo(() => isEnglish ? item.label_en : item.label_te, [isEnglish]);

  return (
    <>
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className={`
        fixed lg:static inset-y-0 left-0 z-50
        bg-white shadow-xl lg:shadow-none
        transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isMobileMenuOpen ? 'w-[300px] sm:w-[350px]' : ''}
        ${isDesktopMenuCollapsed ? 'lg:w-25' : 'lg:w-65'}
      `}>
        <div className="h-full flex flex-col border-r">
          <div className="p-4 border-b flex justify-between items-center">
            <Link to="/teacher" className={`flex items-center gap-3 ${isDesktopMenuCollapsed ? 'justify-center' : ''}`}>
              <img src={SIMSLogo} alt="SIMS Logo" className="h-10 w-15 animate-fade-in-down" />
            </Link>

            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-2 rounded-full hover:bg-gray-100"
              aria-label={isEnglish ? "Close Mobile Menu" : "మొబైల్ మెనూను మూసివేయండి"}
            >
              <FaTimes className="text-gray-500 text-xl" />
            </button>

            <button
              onClick={toggleDesktopMenu}
              className="hidden lg:block p-2 rounded-full hover:bg-gray-100"
              title={isDesktopMenuCollapsed ? (isEnglish ? "Expand Menu" : "మెనూని విస్తరించండి") : (isEnglish ? "Collapse Menu" : "మెనూని కుదించండి")}
              aria-label={isDesktopMenuCollapsed ? (isEnglish ? "Expand Sidebar" : "సైడ్‌బార్‌ను విస్తరించండి") : (isEnglish ? "Collapse Sidebar" : "సైడ్‌బార్‌ను కుదించండి")}
            >
              <FaBars className="text-gray-500 text-xl" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 scrollbar-hide">
            {menuItems.map((group, groupIndex) => (
              <div key={groupIndex} className="flex flex-col gap-1">
                {group.items.map((item) => {
                  if (item.visible.includes(role)) {
                    const isRootPath = item.href === "/teacher";
                    const isActive = isRootPath
                      ? location.pathname === item.href || location.pathname === "/teacher"
                      : location.pathname.startsWith(item.href);

                    return (
                      <Link
                        to={item.href}
                        key={item.label_en}
                        className={`
                          flex items-center gap-3 p-3 rounded-lg
                          transition-all duration-300 ease-in-out
                          ${isDesktopMenuCollapsed ? 'justify-center' : ''}
                          ${isActive
                            ? 'bg-blue-100 text-blue-700 font-medium border-l-4 border-blue-600'
                            : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600'
                          }
                          ${isDesktopMenuCollapsed ? 'py-3' : ''}
                        `}
                      >
                        <item.icon className="text-lg min-w-[24px]" />
                        {!isDesktopMenuCollapsed && (
                          <span className="transition-opacity duration-300 ease-in-out">
                            {getLabel(item)}
                          </span>
                        )}
                      </Link>
                    );
                  }
                  return null;
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Menu;