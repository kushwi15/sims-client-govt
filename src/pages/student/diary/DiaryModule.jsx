// src/pages/student/diary/DiaryModule.jsx
import React, { useState, useMemo, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import axios from 'axios';
import { useLanguage } from '../../../contexts/LanguageContext';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

const content = {
  en: {
    homeworkDiary: 'Homework Diary',
    loading: 'Loading homework...',
    noHomeworkFound: 'No homework assignments found.',
    noHomeworkItems: 'No homework items.',
    teacher: 'Teacher',
    unknown: 'Unknown',
    subject: 'Subject',
    general: 'General',
    noDate: 'No Date',
    errorAuth: 'Authentication required',
    errorClassSection: 'Class or section not found. Please log in again.',
    errorLoad: 'Failed to load homework data',
  },
  te: {
    homeworkDiary: 'హోంవర్క్ డైరీ',
    loading: 'హోంవర్క్ లోడ్ చేస్తోంది...',
    noHomeworkFound: 'హోంవర్క్ అసైన్‌మెంట్లు కనుగొనబడలేదు.',
    noHomeworkItems: 'హోంవర్క్ అంశాలు లేవు.',
    teacher: 'ఉపాధ్యాయుడు',
    unknown: 'తెలియదు',
    subject: 'విషయం',
    general: 'సాధారణ',
    noDate: 'తేదీ లేదు',
    errorAuth: 'ప్రామాణీకరణ అవసరం',
    errorClassSection: 'తరగతి లేదా విభాగం కనుగొనబడలేదు. దయచేసి మళ్లీ లాగిన్ చేయండి.',
    errorLoad: 'హోంవర్క్ డేటాను లోడ్ చేయడంలో విఫలమైంది',
  }
};

const DiaryModule = () => {
    const [homeworkEntries, setHomeworkEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { isEnglish } = useLanguage();
    const currentContent = useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);

    // Fetch homework data from backend
    useEffect(() => {
        const fetchHomework = async () => {
            try {
                setLoading(true);
                setError(null);
                
                // Get auth token from localStorage
                const token = JSON.parse(localStorage.getItem('authToken'));
                if (!token) {
                    setError(currentContent.errorAuth);
                    setLoading(false);
                    return;
                }

                // Get current student's class and section from localStorage
                const userprofileval = JSON.parse(localStorage.getItem('userprofile'));
                const studentClass = userprofileval.class_id;
                const studentSection = userprofileval.section;
                if (!studentClass || !studentSection) {
                    setError(currentContent.errorClassSection);
                    setLoading(false);
                    return;
                }
                
                // Fetch homework diary entries for the student's class and section
                const response = await axios.get(
                    `${API_BASE_URL}/api/diary/homework/class/${studentClass}/section/${studentSection}/under-my-admin`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    }
                );
                
                // If the admin-filtered query returns empty, try without admin filter
                let homeworkData = response.data || [];
                if (homeworkData.length === 0) {
                    try {
                        const simpleResponse = await axios.get(
                            `${API_BASE_URL}/api/diary/homework/class/${studentClass}/section/${studentSection}`,
                            {
                                headers: {
                                    'Authorization': `Bearer ${token}`,
                                    'Content-Type': 'application/json'
                                }
                            }
                        );
                        homeworkData = simpleResponse.data || [];
                    } catch (simpleError) {
                        console.log('Simple query error:', simpleError.response?.data);
                    }
                }
                
                setHomeworkEntries(homeworkData);
            } catch (error) {
                setError(error.response?.data?.message || currentContent.errorLoad);
            } finally {
                setLoading(false);
            }
        };

        fetchHomework();
    }, [currentContent.errorAuth, currentContent.errorClassSection, currentContent.errorLoad]);

    // Group homework by date (using entry.date)
    const homeworkByDate = useMemo(() => {
        const grouped = {};
        homeworkEntries.forEach(entry => {
            const dateKey = entry.date ? entry.date : 'No Date';
            if (!grouped[dateKey]) {
                grouped[dateKey] = [];
            }
            grouped[dateKey].push(entry);
        });
        return grouped;
    }, [homeworkEntries]);

    // Get sorted dates
    const sortedDates = useMemo(() => {
        return Object.keys(homeworkByDate).sort((a, b) => {
            if (a === 'No Date') return 1;
            if (b === 'No Date') return -1;
            return new Date(b) - new Date(a);
        });
    }, [homeworkByDate]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-lg">{currentContent.loading}</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-red-500 text-lg">{error}</div>
            </div>
        );
    }

    return (
        <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">{currentContent.homeworkDiary}</h1>
            {sortedDates.length === 0 ? (
                <div className="text-center py-8">
                    <p className="text-gray-500 text-lg">{currentContent.noHomeworkFound}</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {sortedDates.map(date => (
                        <div key={date} className="border border-gray-200 rounded-lg p-4">
                            <h2 className="text-xl font-semibold text-gray-700 mb-4">
                                {date === 'No Date' ? currentContent.noDate : format(parseISO(date), isEnglish ? 'EEEE, MMMM d, yyyy' : 'yyyy-MM-dd')}
                            </h2>
                            <div className="space-y-4">
                                {homeworkByDate[date].map(entry => (
                                    <div key={entry._id} className="bg-gray-50 rounded-lg p-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-sm text-gray-500">
                                                {currentContent.teacher}: {entry.teacherId || currentContent.unknown}
                                            </span>
                                        </div>
                                        <div className="space-y-2">
                                            {Array.isArray(entry.homeworkItems) && entry.homeworkItems.length > 0 ? (
                                                entry.homeworkItems.map((item, idx) => (
                                                    <div key={idx} className="pl-4 border-l-2 border-blue-200 mb-2">
                                                        <p className="text-sm font-medium text-gray-600">
                                                            {currentContent.subject}: {item.subject || currentContent.general}
                                                        </p>
                                                        <p className="text-gray-700">{item.homework}</p>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-gray-500">{currentContent.noHomeworkItems}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DiaryModule;