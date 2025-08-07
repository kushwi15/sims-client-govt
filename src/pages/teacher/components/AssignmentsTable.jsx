import React, { useState } from "react";
import { useLanguage } from '../../../contexts/LanguageContext';
import { BookOpen, Calendar, CheckCircle, Clock, XCircle, ChevronLeft, ChevronRight } from 'lucide-react'; // Lucide icons

// Translation content for English and Telugu
const content = {
  en: {
    recentAssignments: 'Recent Assignments',
    assignment: 'Assignment',
    class: 'Class',
    dueDate: 'Due Date',
    status: 'Status',
    completed: 'Completed',
    pending: 'Pending',
    late: 'Late',
    noDueDate: 'No due date',
    noAssignments: 'No assignments to display.',
    showing: 'Showing',
    to: 'to',
    of: 'of',
    assignments: 'assignments',
    previous: 'Previous',
    next: 'Next',
  },
  te: {
    recentAssignments: 'ఇటీవలి అసైన్‌మెంట్లు',
    assignment: 'అసైన్‌మెంట్',
    class: 'తరగతి',
    dueDate: 'గడువు తేదీ',
    status: 'స్థితి',
    completed: 'పూర్తయింది',
    pending: 'పెండింగ్',
    late: 'తడవుగా',
    noDueDate: 'గడువు తేదీ లేదు',
    noAssignments: 'ప్రదర్శించడానికి అసైన్‌మెంట్లు లేవు.',
    showing: 'ప్రదర్శిస్తున్న',
    to: 'నుండి',
    of: 'లో',
    assignments: 'అసైన్‌మెంట్లు',
    previous: 'మునుపటి',
    next: 'తర్వాత',
  }
};

const AssignmentsTable = ({ assignments = [] }) => {
  const { isEnglish } = useLanguage();
  const t = (key) => content[isEnglish ? 'en' : 'te'][key];
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Increased items per page for a slightly larger table

  // Calculate pagination
  const totalPages = Math.ceil(assignments.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = assignments.slice(indexOfFirstItem, indexOfLastItem);

  // Status color mapping with icons and translation
  const getStatusDisplay = (status) => {
    switch (status.toLowerCase()) {
      case "completed": return (
        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
          <CheckCircle size={14} /> {t('completed')}
        </span>
      );
      case "pending": return (
        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
          <Clock size={14} /> {t('pending')}
        </span>
      );
      case "late": return (
        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
          <XCircle size={14} /> {t('late')}
        </span>
      );
      default: return (
        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
          {status}
        </span>
      );
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return t('noDueDate');
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(isEnglish ? 'en-US' : 'te-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
        <BookOpen size={28} className="text-purple-600" /> {t('recentAssignments')}
      </h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('assignment')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('class')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('dueDate')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('status')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentItems.length > 0 ? (
              currentItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.assignment}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{item.class}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 flex items-center gap-2">
                    <Calendar size={16} className="text-gray-400" /> {formatDate(item.dueDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusDisplay(item.status)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="px-6 py-8 text-center text-gray-500 text-lg italic">
                  {t('noAssignments')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {assignments.length > itemsPerPage && (
        <div className="flex flex-col sm:flex-row items-center justify-between mt-6 pt-4 border-t border-gray-200">
          <div>
            <p className="text-sm text-gray-700">
              {t('showing')} <span className="font-semibold">{indexOfFirstItem + 1}</span> {t('to')}{" "}
              <span className="font-semibold">
                {Math.min(indexOfLastItem, assignments.length)}
              </span>{" "}
              {t('of')} <span className="font-semibold">{assignments.length}</span> {t('assignments')}
            </p>
          </div>
          <div className="flex space-x-2 mt-4 sm:mt-0">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-1
                ${currentPage === 1 ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'}`}
            >
              <ChevronLeft size={16} /> {t('previous')}
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200
                  ${currentPage === i + 1 ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-1
                ${currentPage === totalPages ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'}`}
            >
              {t('next')} <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentsTable;
