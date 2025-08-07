// For Parent Menu

import { useState, useEffect } from "react";
import { role } from "../profile/ProfileContext";
import { Link, useLocation } from "react-router-dom";
import SIMSLogo from '../../../assets/sims-logo.png';
import {
  FaSchool, FaUsers, FaCreditCard, FaBook, FaClipboardList, FaChartBar,
  FaUserCheck, FaCalendarCheck, FaComments, FaBullhorn, FaQuestionCircle,
  FaTimes, FaBars, FaCalendarAlt
} from "react-icons/fa";
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the language hook

// Define your menu items with ABSOLUTE paths and translations
export const menuItems = [
  {
    items: [
      { icon: FaSchool, label_en: "Home", label_te: "హోమ్", href: "/parent", visible: ["admin", "teacher", "student", "parent"], keywords: ["dashboard", "overview"] },
      { icon: FaUsers, label_en: "My Children", label_te: "నా పిల్లలు", href: "/parent/mychildren", visible: ["parent"], keywords: ["students", "children", "wards"] },
      { icon: FaCreditCard, label_en: "Fee", label_te: "ఫీజు", href: "/parent/fee", visible: ["parent"], keywords: ["payments", "dues", "financial"] },
      { icon: FaBook, label_en: "Diary", label_te: "డైరీ", href: "/parent/diary", visible: ["admin", "teacher", "student", "parent"], keywords: ["notes", "daily log"] },
      { icon: FaClipboardList, label_en: "Exam Reports", label_te: "పరీక్షా నివేదికలు", href: "/parent/exams", visible: ["admin", "teacher", "student", "parent"], keywords: ["grades", "tests", "results", "examinations"] },
      { icon: FaUserCheck, label_en: "Attendance", label_te: "హాజరు", href: "/parent/attendance", visible: ["admin", "teacher", "student", "parent"], keywords: ["presence", "absent", "absenteeism"] },
      { icon: FaCalendarAlt, label_en: "Leaves", label_te: "సెలవులు", href: "/parent/leaves", visible: ["admin", "teacher","parent"], keywords: ["leave requests", "absences"] },
      { icon: FaCalendarCheck, label_en: "Events", label_te: "ఈవెంట్‌లు", href: "/parent/events", visible: ["admin", "teacher", "student", "parent"], keywords: ["school events", "calendar", "activities"] },
      { icon: FaComments, label_en: "Messages", label_te: "సందేశాలు", href: "/parent/messages", visible: ["admin", "teacher", "student", "parent"], keywords: ["chat", "communication", "inbox"] },
      { icon: FaBullhorn, label_en: "Announcements", label_te: "ప్రకటనలు", href: "/parent/announcements", visible: ["admin", "teacher", "student", "parent"], keywords: ["notices", "updates", "school news"] },
      { icon: FaQuestionCircle, label_en: "Help", label_te: "సహాయం", href: "/parent/help", visible: ["admin", "teacher", "student", "parent"], keywords: ["support", "faq", "assistance"] },
    ],
  },
];

const ParentMenu = ({ isMobileMenuOpen, setIsMobileMenuOpen }) => {
  const location = useLocation();
  const [isDesktopMenuCollapsed, setIsDesktopMenuCollapsed] = useState(false);
  const { isEnglish } = useLanguage(); // Use the language hook

  // Effect to close mobile menu whenever the route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location, setIsMobileMenuOpen]);

  // Function to toggle the desktop menu collapse state
  const toggleDesktopMenu = () => {
    setIsDesktopMenuCollapsed(!isDesktopMenuCollapsed);
  };

  return (
    <>
      {/* Mobile Overlay: visible when mobile menu is open on small screens */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Menu Container */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50
        bg-white shadow-xl lg:shadow-none
        transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isMobileMenuOpen ? 'w-[300px] sm:w-[350px]' : ''}
        ${isDesktopMenuCollapsed ? 'lg:w-25' : 'lg:w-65'}
      `}>
        <div className="h-full flex flex-col border-r">
          {/* Menu Header (Logo and Toggle Buttons) */}
          <div className="p-4 border-b flex justify-between items-center">
            {/* Logo and App Name */}
            <Link to="/parent" className={`flex items-center gap-3 ${isDesktopMenuCollapsed ? 'justify-center' : ''}`}>
              <img src={SIMSLogo} alt="SIMS Logo" className="h-10 w-15 animate-fade-in-down" />
            </Link>

            {/* Mobile Close Button (only visible on small screens) */}
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-2 rounded-full hover:bg-gray-100"
              aria-label="Close Mobile Menu"
            >
              <FaTimes className="text-gray-500 text-xl" />
            </button>

            {/* Desktop Toggle Button (only visible on large screens) */}
            <button
                onClick={toggleDesktopMenu}
                className="hidden lg:block p-2 rounded-full hover:bg-gray-100"
                title={isDesktopMenuCollapsed ? "Expand Menu" : "Collapse Menu"}
                aria-label={isDesktopMenuCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
                <FaBars className="text-gray-500 text-xl" />
            </button>
          </div>

          {/* Menu Items List */}
          <div className="flex-1 overflow-y-auto p-3 scrollbar-hide">
            {menuItems.map((group, groupIndex) => (
              <div key={groupIndex} className="flex flex-col gap-1">
                {group.items.map((item) => {
                  if (item.visible.includes(role)) {
                    const isRootPath = item.href === "/parent";
                    const isActive = isRootPath
                      ? location.pathname === item.href || location.pathname === "/parent"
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
                            {isEnglish ? item.label_en : item.label_te}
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

export default ParentMenu;