// Menu.jsx
import { useState, useEffect } from "react";
import { role } from "../profile/ProfileContext";
import { Link, useLocation } from "react-router-dom";
import SIMSLogo from '../../../assets/sims-logo.png';
import { FaSchool, FaChalkboardTeacher, FaUserGraduate, FaUsers, FaCreditCard,
  FaLandmark, FaBook, FaClipboardList, FaRegCalendarAlt, FaClipboardCheck, FaDesktop,
  FaChartBar, FaUserCheck, FaCalendarCheck, FaComments, FaBullhorn, FaQuestionCircle,
  FaLaptopCode, FaTimes, FaBars, FaCalendarAlt, FaUserPlus, FaAddressCard} from "react-icons/fa";
import { useLanguage } from '../../../contexts/LanguageContext'; 

// Define your menu items with absolute paths and translations
export const menuItems = [
  {
    items: [
      { icon: FaSchool, label_en: "Home", label_te: "హోమ్", href: "/admin", visible: ["admin", "teacher", "student", "parent"], keywords: ["dashboard", "overview"] },
      { icon: FaChalkboardTeacher, label_en: "Teachers", label_te: "ఉపాధ్యాయులు", href: "/admin/teachers", visible: ["admin", "teacher"], keywords: ["faculty", "staff", "educators"] },
      { icon: FaAddressCard, label_en: "Admissions", label_te: "అడ్మిషన్లు", href: "/admin/admissions", visible: ["admin", "teacher"], keywords: ["admission", "users"] },
      { icon: FaUserGraduate, label_en: "Students", label_te: "విద్యార్థులు", href: "/admin/students", visible: ["admin", "teacher"], keywords: ["pupils", "learners"] },
      { icon: FaUsers, label_en: "Parents", label_te: "తల్లిదండ్రులు", href: "/admin/parents", visible: ["admin", "teacher"], keywords: ["guardians", "family"] },
      { icon: FaCreditCard, label_en: "Fee", label_te: "ఫీజు", href: "/admin/fee", visible: ["admin"], keywords: ["payments", "dues", "tuition"] },
      { icon: FaLandmark, label_en: "Bank", label_te: "బ్యాంకు", href: "/admin/bank", visible: ["admin"], keywords: ["accounts", "transactions", "finance"] },
      { icon: FaBook, label_en: "Subjects", label_te: "సబ్జెక్టు", href: "/admin/subjects", visible: ["admin"], keywords: ["courses", "curriculum"] },
      { icon: FaLaptopCode, label_en: "Classes", label_te: "తరగతులు", href: "/admin/classes", visible: ["admin", "teacher"], keywords: ["sections", "grades"] },
      { icon: FaClipboardList, label_en: "Exam Reports", label_te: "పరీక్ష నివేదికలు", href: "/admin/exams", visible: ["admin", "teacher", "student", "parent"], keywords: ["tests", "assessments", "grades", "results"] },
      { icon: FaRegCalendarAlt, label_en: "Schedules", label_te: "షెడ్యూల్స్", href: "/admin/schedules", visible: ["admin", "teacher", "student", "parent"], keywords: ["timetables", "calendar", "daily plan"] },
      { icon: FaClipboardCheck, label_en: "Assignments", label_te: "అసైన్‌మెంట్లు", href: "/admin/assignments", visible: ["admin", "teacher", "student", "parent"], keywords: ["homework", "tasks", "projects"] },
      { icon: FaDesktop, label_en: "Library", label_te: "గ్రంథాలయం", href: "/admin/library", visible: ["admin", "teacher", "student", "parent"], keywords: ["books", "resources", "reading"] },
      { icon: FaChartBar, label_en: "Results", label_te: "ఫలితాలు", href: "/admin/results", visible: ["admin", "teacher", "student", "parent"], keywords: ["scores", "performance", "outcomes"] },
      { icon: FaUserCheck, label_en: "Attendance", label_te: "హాజరు", href: "/admin/attendance", visible: ["admin", "teacher","parent"], keywords: ["presence", "absent", "roll call"] },
      { icon: FaCalendarAlt, label_en: "Leaves", label_te: "సెలవులు", href: "/admin/leaves", visible: ["admin", "teacher", "student", "parent"], keywords: ["absences", "vacation", "holiday"] },
      { icon: FaCalendarCheck, label_en: "Events", label_te: "ఈవెంట్‌లు", href: "/admin/events", visible: ["admin", "teacher", "student", "parent"], keywords: ["activities", "functions", "gatherings"] },
      { icon: FaComments, label_en: "Messages", label_te: "సందేశాలు", href: "/admin/messages", visible: ["admin", "teacher", "student", "parent"], keywords: ["chats", "communications", "inbox"] },
      { icon: FaBullhorn, label_en: "Announcements", label_te: "ప్రకటనలు", href: "/admin/announcements", visible: ["admin", "teacher", "student", "parent"], keywords: ["notices", "alerts", "news"] },
      { icon: FaQuestionCircle, label_en: "Help", label_te: "సహాయం", href: "/admin/help", visible: ["admin", "teacher", "student", "parent"], keywords: ["support", "faq", "guidance"] },
    ],
  },
];

const Menu = ({ isMobileMenuOpen, setIsMobileMenuOpen }) => {
  const location = useLocation();
  const [isDesktopMenuCollapsed, setIsDesktopMenuCollapsed] = useState(false);
  const { isEnglish } = useLanguage(); // Use the language hook

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location, setIsMobileMenuOpen]);

  const toggleDesktopMenu = () => {
    setIsDesktopMenuCollapsed(!isDesktopMenuCollapsed);
  };

  const getLabel = (item) => isEnglish ? item.label_en : item.label_te;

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
            <Link to="/" className={`flex items-center gap-3 ${isDesktopMenuCollapsed ? 'justify-center' : ''}`}>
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
                    const isRootPath = item.href === "/admin";
                    const isActive = isRootPath
                      ? location.pathname === item.href || location.pathname === "/"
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