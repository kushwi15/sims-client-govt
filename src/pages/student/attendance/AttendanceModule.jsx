// AttendanceModule.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle, XCircle, Clock, Calendar as CalendarIcon, CalendarDays, AlertCircle, Ban } from 'lucide-react';
import Calendar from './Calendar';
import axios from 'axios';
import { useLanguage } from '../../../contexts/LanguageContext';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

// Language Content Object
const content = {
    en: {
        title: 'Attendance',
        present: 'Present',
        absent: 'Absent',
        halfDays: 'Half Days',
        leaves: 'Leaves',
        loading: 'Loading attendance data...',
        error: 'Failed to load attendance data.',
        detailsTitle: 'Attendance Details',
        detailsFor: (date) => `Details for ${date}`,
        selectDate: 'Select a date to view details',
        noAttendanceSunday: 'No attendance recorded on Sundays',
        noAttendance: 'No attendance record for this date',
        checkOut: 'Check Out',
        studentIdNotFound: 'Student user_id not found. Please log in again.',
        studentProfileNotFound: 'Student profile not found.'
    },
    te: {
        title: 'హాజరు',
        present: 'హాజరైనవారు',
        absent: 'గైర్హాజరు',
        halfDays: 'సగం రోజులు',
        leaves: 'సెలవులు',
        loading: 'హాజరు డేటా లోడ్ అవుతోంది...',
        error: 'హాజరు డేటాను లోడ్ చేయడంలో విఫలమైంది.',
        detailsTitle: 'హాజరు వివరాలు',
        detailsFor: (date) => `${date} వివరాలు`,
        selectDate: 'వివరాలు చూడటానికి ఒక తేదీని ఎంచుకోండి',
        noAttendanceSunday: 'ఆదివారాల్లో హాజరు నమోదు చేయబడలేదు',
        noAttendance: 'ఈ తేదీకి హాజరు రికార్డు లేదు',
        checkOut: 'చెక్ అవుట్',
        studentIdNotFound: 'విద్యార్థి యూజర్ ఐడి కనుగొనబడలేదు. దయచేసి మళ్ళీ లాగిన్ చేయండి.',
        studentProfileNotFound: 'విద్యార్థి ప్రొఫైల్ కనుగొనబడలేదు.'
    },
};

const AttendanceModule = () => {
    const { isEnglish } = useLanguage();
    const currentContent = useMemo(() => (isEnglish ? content.en : content.te), [isEnglish]);

    const [allAttendanceData, setAllAttendanceData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const userprofileval = JSON.parse(localStorage.getItem('userprofile'));
    
    // Get student ID from localStorage
    const userProfile = JSON.parse(localStorage.getItem('userprofile'));
    const studentId = userProfile && (userProfile.user_id || userProfile._id || userProfile.id);

    useEffect(() => {
        const fetchAttendance = async () => {
            setLoading(true);
            setError(null);
            try {
                const token = JSON.parse(localStorage.getItem('authToken'));
                const userId = userprofileval.user_id;
                if (!userId) throw new Error(currentContent.studentIdNotFound);

                const profileRes = await axios.get(`${API_BASE_URL}/api/students/by-userid/${userId}`,
                    token ? { headers: { Authorization: `Bearer ${token}` } } : {}
                );

                const student = profileRes.data;
                if (!student || !student._id) throw new Error(currentContent.studentProfileNotFound);

                const response = await axios.get(`${API_BASE_URL}/api/student-attendance/student/${student._id}/under-my-admin`,
                    token ? { headers: { Authorization: `Bearer ${token}` } } : {}
                );
                // Map backend fields to frontend format
                const mapped = (response.data || []).map(item => ({
                    date: item.date ? new Date(item.date).toISOString().slice(0, 10) : '',
                    status: (item.status || '').toLowerCase().replace(' ', '-'), // e.g., 'Half Day' -> 'half-day'
                    reason: item.comment || '',
                    checkOut: item.checkOut || undefined,
                }));
                setAllAttendanceData(mapped);
            } catch (err) {
                setError(currentContent.error);
                setAllAttendanceData([]);
            }
            setLoading(false);
        };
        if (studentId) fetchAttendance();
    }, [studentId, userprofileval.user_id, currentContent.studentIdNotFound, currentContent.studentProfileNotFound, currentContent.error]);

    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);
    const [monthlyAttendanceData, setMonthlyAttendanceData] = useState([]);
    const [stats, setStats] = useState({
        present: 0,
        absent: 0,
        halfDays: 0,
        leave: 0,
    });

    useEffect(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth(); // 0-indexed month

        const filteredData = allAttendanceData.filter(item => {
            const itemDate = new Date(item.date);
            return itemDate.getFullYear() === year && itemDate.getMonth() === month;
        });
        setMonthlyAttendanceData(filteredData);
    }, [currentMonth, allAttendanceData]);

    useEffect(() => {
        const calculateStats = () => {
            const present = monthlyAttendanceData.filter(a => a.status === 'present').length;
            const absent = monthlyAttendanceData.filter(a => a.status === 'absent').length;
            const halfDays = monthlyAttendanceData.filter(a => a.status === 'half-day').length;
            const leave = monthlyAttendanceData.filter(a => a.status === 'leave').length;

            setStats({
                present,
                absent,
                halfDays,
                leave,
            });
        };

        calculateStats();
    }, [monthlyAttendanceData]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'present': return 'bg-green-100 text-green-800';
            case 'absent': return 'bg-red-100 text-red-800';
            case 'half-day': return 'bg-blue-100 text-blue-800';
            case 'leave': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <span className="text-lg text-gray-500">{currentContent.loading}</span>
            </div>
        );
    }
    if (error) {
        return (
            <div className="flex justify-center items-center h-64">
                <span className="text-lg text-red-500">{error}</span>
            </div>
        );
    }

    return (
        <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                    <CalendarDays size={32} className="text-indigo-600" />
                    {currentContent.title}
                </h1>
            </div>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg shadow border border-gray-200 flex flex-col items-center justify-center text-center">
                    <CheckCircle className="text-green-600 mb-1" size={24} />
                    <h3 className="text-sm font-medium text-gray-500">{currentContent.present}</h3>
                    <p className="text-2xl font-bold text-green-600">{stats.present}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow border border-gray-200 flex flex-col items-center justify-center text-center">
                    <XCircle className="text-red-600 mb-1" size={24} />
                    <h3 className="text-sm font-medium text-gray-500">{currentContent.absent}</h3>
                    <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow border border-gray-200 flex flex-col items-center justify-center text-center">
                    <Clock className="text-blue-600 mb-1" size={24} />
                    <h3 className="text-sm font-medium text-gray-500">{currentContent.halfDays}</h3>
                    <p className="text-2xl font-bold text-blue-600">{stats.halfDays}</p>
                </div>
                {/* New card for Leaves */}
                <div className="bg-white p-4 rounded-lg shadow border border-gray-200 flex flex-col items-center justify-center text-center">
                    <AlertCircle className="text-yellow-600 mb-1" size={24} />
                    <h3 className="text-sm font-medium text-gray-500">{currentContent.leaves}</h3>
                    <p className="text-2xl font-bold text-yellow-600">{stats.leave}</p>
                </div>
            </div>

            {/* Calendar View Component */}
            <Calendar
                currentMonth={currentMonth}
                monthlyAttendanceData={monthlyAttendanceData}
                selectedDate={selectedDate}
                setSelectedDate={setSelectedDate}
                setCurrentMonth={setCurrentMonth}
            />

            {/* Attendance Details */}
            <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold">{currentContent.detailsTitle}</h2>
                    <p className="text-sm text-gray-500">
                        {selectedDate
                            ? currentContent.detailsFor(selectedDate.date.toDateString())
                            : currentContent.selectDate}
                    </p>
                </div>

                {selectedDate ? (
                    selectedDate.attendance ? (
                        <div className={`p-4`}>
                            <div className={`flex items-center justify-between p-3 rounded-lg ${getStatusColor(selectedDate.attendance.status)} mb-4`}>
                                <div className="flex items-center">
                                    {selectedDate.attendance.status === 'present' && <CheckCircle className="text-green-500" size={18} />}
                                    {selectedDate.attendance.status === 'absent' && <XCircle className="text-red-500" size={18} />}
                                    {selectedDate.attendance.status === 'half-day' && <Clock className="text-blue-500" size={18} />}
                                    {selectedDate.attendance.status === 'leave' && <AlertCircle className="text-yellow-600" size={18} />}
                                    <span className="ml-2 font-medium capitalize">{selectedDate.attendance.status}</span>
                                </div>
                                {selectedDate.attendance.reason && (
                                    <span className="text-sm">{selectedDate.attendance.reason}</span>
                                )}
                            </div>

                            {selectedDate.attendance.checkOut && (
                                <div className="grid grid-cols-1 gap-4">
                                    <div className="border rounded-lg p-4">
                                        <h3 className="text-sm font-medium text-gray-500 mb-2">{currentContent.checkOut}</h3>
                                        <div className="flex items-center">
                                            <Clock className="text-gray-400 mr-2" size={18} />
                                            <span className="text-lg font-medium">
                                                {selectedDate.attendance.checkOut}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="p-4 text-center text-gray-500">
                            {selectedDate.date.getDay() === 0 ? (
                                <>
                                    <Ban className="mx-auto mb-2 text-gray-400" size={24} />
                                    <p>{currentContent.noAttendanceSunday}</p>
                                </>
                            ) : (
                                <>
                                    <CalendarIcon className="mx-auto mb-2 text-gray-400" size={24} />
                                    <p>{currentContent.noAttendance}</p>
                                </>
                            )}
                        </div>
                    )
                ) : (
                    <div className="p-4 text-center text-gray-500">
                        <CalendarIcon className="mx-auto mb-2 text-gray-400" size={24} />
                        <p>{currentContent.selectDate}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AttendanceModule;