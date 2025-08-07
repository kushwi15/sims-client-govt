import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, ChevronDown, ChevronUp, User, Book, Hash, Percent, Award,
  Filter, X, Star, Trophy, TrendingUp, AlertCircle, Download
} from 'lucide-react';
import { mockStudentsData, mockSubjectsConfig } from './mockData';

const ResultsModule = () => {
  const [studentsData, setStudentsData] = useState([]);
  const [subjectsConfig, setSubjectsConfig] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [filterGradeCategory, setFilterGradeCategory] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [activeFilters, setActiveFilters] = useState([]);
  const [allClasses, setAllClasses] = useState([]);
  const [allSections, setAllSections] = useState([]);

  useEffect(() => {
    setStudentsData(mockStudentsData);
    setSubjectsConfig(mockSubjectsConfig);
    const classes = Array.from(new Set(mockStudentsData.map(s => s.class))).filter(Boolean);
    const sections = Array.from(new Set(mockStudentsData.map(s => s.section))).filter(Boolean);
    setAllClasses(classes);
    setAllSections(sections);
  }, []);

  const gradeCategories = ['Excellent', 'Good', 'Average', 'Poor'];

  const studentsWithCalculatedResults = useMemo(() => {
    return studentsData.map(student => {
      if (
        student.totalMarksObtained !== undefined &&
        student.totalMaxMarks !== undefined &&
        student.overallPercentage !== undefined &&
        student.gradeCategory !== undefined
      ) {
        return student;
      }
      let totalMarksObtained = 0;
      let totalMaxMarks = 0;
      let subjectsAttempted = 0;
      Object.entries(student.marks).forEach(([subject, marks]) => {
        const subjectConf = subjectsConfig[subject];
        if (subjectConf) {
          totalMarksObtained += marks;
          totalMaxMarks += subjectConf.maxMarks;
          subjectsAttempted++;
        }
      });
      const overallPercentage = subjectsAttempted > 0
        ? (totalMarksObtained / totalMaxMarks) * 100
        : 0;
      let gradeCategory = 'Poor';
      if (overallPercentage >= 85) gradeCategory = 'Excellent';
      else if (overallPercentage >= 70) gradeCategory = 'Good';
      else if (overallPercentage >= 50) gradeCategory = 'Average';
      return {
        ...student,
        totalMarksObtained,
        totalMaxMarks,
        overallPercentage: parseFloat(overallPercentage.toFixed(2)),
        gradeCategory
      };
    });
  }, [studentsData, subjectsConfig]);

  const filteredStudents = useMemo(() => {
    let filtered = studentsWithCalculatedResults;

    if (!filterClass) {
      setActiveFilters([]);
      return [];
    }
    filtered = filtered.filter(student => student.class === filterClass);
    if (searchTerm) {
      filtered = filtered.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterSection) {
      filtered = filtered.filter(student => student.section === filterSection);
    }
    if (filterGradeCategory) {
      filtered = filtered.filter(student => student.gradeCategory === filterGradeCategory);
    }

    const filters = [];
    if (searchTerm) filters.push(`Search: "${searchTerm}"`);
    if (filterClass) filters.push(`Class: ${filterClass}`);
    if (filterSection) filters.push(`Section: ${filterSection}`);
    if (filterGradeCategory) filters.push(`Grade: ${filterGradeCategory}`);
    setActiveFilters(filters);

    return filtered;
  }, [studentsWithCalculatedResults, searchTerm, filterClass, filterSection, filterGradeCategory]);

  const sortedStudents = useMemo(() => {
    if (!sortConfig.key) return filteredStudents;
    const sortableStudents = [...filteredStudents];
    sortableStudents.sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];
      if ([
        'overallPercentage', 'rollNo', 'totalMarksObtained'
      ].includes(sortConfig.key)) {
        aValue = parseFloat(aValue);
        bValue = parseFloat(bValue);
      } else if (sortConfig.key === 'class') {
        const classNumA = parseInt((aValue || '').replace('Grade ', ''));
        const classNumB = parseInt((bValue || '').replace('Grade ', ''));
        if (classNumA < classNumB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (classNumA > classNumB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      } else if (sortConfig.key === 'gradeCategory') {
        const categoryOrder = { 'Excellent': 4, 'Good': 3, 'Average': 2, 'Poor': 1 };
        const orderA = categoryOrder[aValue] || 0;
        const orderB = categoryOrder[bValue] || 0;
        if (orderA < orderB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (orderA > orderB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      }
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sortableStudents;
  }, [filteredStudents, sortConfig]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? <ChevronUp size={14} className="ml-1 inline" /> : <ChevronDown size={14} className="ml-1 inline" />;
  };

  const allSubjects = useMemo(() => {
    if (!filterClass) return [];
    const classSubjects = new Set();
    studentsWithCalculatedResults
      .filter(student => student.class === filterClass)
      .forEach(student => {
        Object.keys(student.marks).forEach(subject => classSubjects.add(subject));
      });
    return Array.from(classSubjects);
  }, [studentsWithCalculatedResults, filterClass]);

  const getGradeCategoryColor = (category) => {
    switch (category) {
      case 'Excellent':
        return 'bg-green-500 text-white';
      case 'Good':
        return 'bg-blue-500 text-white';
      case 'Average':
        return 'bg-yellow-500 text-white';
      case 'Poor':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-300 text-gray-800';
    }
  };

  const getGradeCategoryIcon = (category) => {
    switch (category) {
      case 'Excellent':
        return <Trophy size={14} className="inline mr-1" />;
      case 'Good':
        return <Star size={14} className="inline mr-1" />;
      case 'Average':
        return <TrendingUp size={14} className="inline mr-1" />;
      case 'Poor':
        return <AlertCircle size={14} className="inline mr-1" />;
      default:
        return null;
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterClass('');
    setFilterSection('');
    setFilterGradeCategory('');
  };

  const handleDownloadReport = () => {
    if (sortedStudents.length === 0) {
      const messageBox = document.createElement('div');
      messageBox.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
      messageBox.innerHTML = `
        <div class="bg-white p-6 rounded-lg shadow-lg text-center">
          <p class="text-lg font-semibold text-red-800 mb-4">No data to download.</p>
          <button id="closeMessageBox" class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">OK</button>
        </div>
      `;
      document.body.appendChild(messageBox);
      document.getElementById('closeMessageBox').onclick = () => {
        document.body.removeChild(messageBox);
      };
      return;
    }

    const headers = [
      "Student ID", "Name", "Class", "Section", "Roll No",
      ...allSubjects.map(sub => `${sub} Marks`),
      "Total Marks Obtained", "Total Max Marks", "Overall Percentage", "Grade Category"
    ];

    const rows = sortedStudents.map(student => {
      const studentMarks = allSubjects.map(subject =>
        student.marks[subject] !== undefined ? student.marks[subject] : 'N/A'
      );
      return [
        `"${student.id}"`,
        `"${student.name.replace(/"/g, '""')}"`,
        `"${student.class}"`,
        `"${student.section}"`,
        student.rollNo,
        ...studentMarks,
        student.totalMarksObtained,
        student.totalMaxMarks,
        `${student.overallPercentage}%`,
        `"${student.gradeCategory}"`
      ].join(',');
    });

    const csvContent = [
      headers.join(','),
      ...rows
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'student_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  return (
      <div className="max-w-7xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-xl overflow-hidden">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">Student Results Dashboard</h2>
              <p className="text-purple-100 text-sm mt-0.5">Performance overview</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-white/10 backdrop-blur-sm rounded-md px-3 py-1 flex items-center">
                <Award size={16} className="mr-1" />
                <span className="text-sm font-medium">{filterClass ? sortedStudents.length : 0} Students</span>
              </div>
              <button
                onClick={handleDownloadReport}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-md px-3 py-1 flex items-center text-sm font-medium transition-colors duration-200"
                title="Download Report as CSV"
              >
                <Download size={16} className="mr-1" />
                Download
              </button>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row flex-wrap items-center gap-4">
            <div className="relative flex-grow min-w-[200px]">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="text-gray-400" size={18} />
              </div>
              <input
                type="text"
                placeholder="Search by name or roll number..."
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                disabled={!filterClass}
              />
            </div>

            <div className="relative w-full md:w-auto min-w-[150px]">
              <select
                className="w-full pl-3 pr-8 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600"
                value={filterClass}
                onChange={(e) => {
                  setFilterClass(e.target.value);
                  setFilterSection('');
                  setFilterGradeCategory('');
                  setSearchTerm('');
                }}
              >
                <option value="">Select Class</option>
                {allClasses.map(cls => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
            </div>

            <div className="relative w-full md:w-auto min-w-[150px]">
              <select
                className="w-full pl-3 pr-8 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600"
                value={filterSection}
                onChange={(e) => setFilterSection(e.target.value)}
                disabled={!filterClass}
              >
                <option value="">All Sections</option>
                {allSections.map(section => (
                  <option key={section} value={section}>{section}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
            </div>

            <div className="relative w-full md:w-auto min-w-[150px]">
              <select
                className="w-full pl-3 pr-8 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600"
                value={filterGradeCategory}
                onChange={(e) => setFilterGradeCategory(e.target.value)}
                disabled={!filterClass}
              >
                <option value="">All Grades</option>
                {gradeCategories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
            </div>
            {activeFilters.length > 0 && (
                <button
                onClick={clearFilters}
                className="flex items-center text-xs text-red-500 hover:text-red-700 dark:hover:text-red-400 transition-colors duration-300 ml-auto md:ml-0"
              >
                <X size={14} className="mr-1" />
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        {filterClass ? (
          <>
            <div className="overflow-x-auto text-sm max-h-[400px] overflow-y-auto">
              <div className="inline-block min-w-full align-middle">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0 z-10">
                    <tr>
                      <th
                        className="w-48 px-4 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        onClick={() => requestSort('name')}
                      >
                        <div className="flex items-center">
                          <User size={14} className="mr-1" />
                          <span>Name</span>
                          {getSortIcon('name')}
                        </div>
                      </th>
                      <th
                        className="w-20 px-2 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        onClick={() => requestSort('class')}
                      >
                        <div className="flex items-center">
                          <Book size={14} className="mr-0.5" />
                          <span>Class</span>
                          {getSortIcon('class')}
                        </div>
                      </th>
                      <th
                        className="w-16 px-2 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        onClick={() => requestSort('section')}
                      >
                        <div className="flex items-center">
                          <span>Sec</span>
                          {getSortIcon('section')}
                        </div>
                      </th>
                      <th
                        className="w-16 px-2 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        onClick={() => requestSort('rollNo')}
                      >
                        <span>Roll No</span>
                        {getSortIcon('rollNo')}
                      </th>
                      {allSubjects.map(subject => (
                        <th
                          key={subject}
                          className="w-20 px-2 py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                        >
                          <div className="flex flex-col items-center">
                            <span className="font-medium truncate">{subject.split(' ')[0]}</span>
                            <span className="text-[0.65rem] text-gray-400">/{subjectsConfig[subject]?.maxMarks || '?'}</span>
                          </div>
                        </th>
                      ))}
                      <th className="w-20 px-2 py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        <span>Total</span>
                      </th>
                      <th
                        className="w-20 px-2 py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        onClick={() => requestSort('overallPercentage')}
                      >
                        <div className="flex items-center justify-center">
                          <span>%</span>
                          {getSortIcon('overallPercentage')}
                        </div>
                      </th>
                      <th
                        className="w-20 px-2 py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        onClick={() => requestSort('gradeCategory')}
                      >
                        <div className="flex items-center justify-center">
                          <Award size={12} className="mr-0.5" />
                          <span>Grade</span>
                          {getSortIcon('gradeCategory')}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {sortedStudents.length > 0 ? (
                      sortedStudents.map(student => (
                        <tr
                          key={student.id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                        >
                          <td className="w-48 px-4 py-2 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-8 w-8 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                                <User size={14} className="text-purple-600 dark:text-purple-300" />
                              </div>
                              <div className="ml-3 min-w-0">
                                <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{student.name}</div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 truncate">ID: {student.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="w-20 px-2 py-2 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                            {student.class}
                          </td>
                          <td className="w-16 px-2 py-2 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs">
                              {student.section}
                            </span>
                          </td>
                          <td className="w-16 px-2 py-2 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                            {student.rollNo}
                          </td>
                          {allSubjects.map(subject => (
                            <td key={`${student.id}-${subject}`} className="w-20 px-2 py-2 whitespace-nowrap text-center">
                              <div className={`px-2 py-1 rounded-md text-xs font-semibold ${
                                student.marks[subject] !== undefined && student.marks[subject] >= (subjectsConfig[subject]?.passingMarks || 0) ?
                                'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                                'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                              }`}>
                                {student.marks[subject] !== undefined ? student.marks[subject] : 'N/A'}
                              </div>
                            </td>
                          ))}
                          <td className="w-20 px-2 py-2 whitespace-nowrap text-center">
                            <div className="flex flex-col items-center">
                              <span className="text-sm font-bold text-gray-900 dark:text-white">{student.totalMarksObtained}</span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                /{student.totalMaxMarks}
                              </span>
                            </div>
                          </td>
                          <td className="w-20 px-2 py-2 whitespace-nowrap text-center">
                            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
                              {student.overallPercentage}%
                            </span>
                          </td>
                          <td className="w-20 px-2 py-2 whitespace-nowrap text-center">
                            <span className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${getGradeCategoryColor(student.gradeCategory)}`}>
                              {getGradeCategoryIcon(student.gradeCategory)}
                              {student.gradeCategory}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5 + allSubjects.length} className="px-4 py-12 text-center bg-gray-50 dark:bg-gray-700">
                          <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                            <Search size={48} className="mb-4 text-gray-300 dark:text-gray-600" />
                            <h3 className="text-lg font-medium mb-2">No results found</h3>
                            <p className="max-w-md text-sm">Please try adjusting your search or filter criteria.</p>
                            <button
                              onClick={clearFilters}
                              className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-300 text-sm font-medium"
                            >
                              Clear all filters
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            {sortedStudents.length > 0 && (
              <div className="bg-gray-100 dark:bg-gray-900 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div className="text-xs text-gray-600 dark:text-gray-300">
                    Showing <span className="font-semibold">{sortedStudents.length}</span> of <span className="font-semibold">{studentsData.filter(s => s.class === filterClass).length}</span> students
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs font-medium">
                    <div className="flex items-center">
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500 mr-1.5"></span>
                      <span>Excellent: {sortedStudents.filter(s => s.gradeCategory === 'Excellent').length}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-1.5"></span>
                      <span>Good: {sortedStudents.filter(s => s.gradeCategory === 'Good').length}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 mr-1.5"></span>
                      <span>Average: {sortedStudents.filter(s => s.gradeCategory === 'Average').length}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 mr-1.5"></span>
                      <span>Poor: {sortedStudents.filter(s => s.gradeCategory === 'Poor').length}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="p-16 text-center bg-gray-50 dark:bg-gray-900">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg inline-block max-w-sm">
              <Book size={48} className="text-purple-500 mb-4 mx-auto" />
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Select a Class</h3>
              <p className="text-gray-600 dark:text-gray-400">Please choose a class from the dropdown to display the student results.</p>
            </div>
          </div>
        )}
      </div>
  );
};

export default ResultsModule;