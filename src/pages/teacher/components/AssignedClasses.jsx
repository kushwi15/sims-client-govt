// src/components/AssignedClasses.jsx
import React from "react";
import { BookOpen, Tag, Hash } from 'lucide-react'; // Importing icons

function AssignedClasses() {
  // Mock data for assigned classes directly within the component
  const classes = [
    {
      id: 'cls1',
      subject: 'Mathematics',
      grade: '10',
      section: 'A'
    },
    {
      id: 'cls2',
      subject: 'Science',
      grade: '9',
      section: 'B'
    },
    {
      id: 'cls3',
      subject: 'History',
      grade: '11',
      section: 'C'
    },
    {
      id: 'cls4',
      subject: 'English',
      grade: '10',
      section: 'B'
    },
    {
        id: 'cls5',
        subject: 'Physics',
        grade: '12',
        section: 'A'
    },
    {
        id: 'cls6',
        subject: 'Chemistry',
        grade: '11',
        section: 'B'
    },
    {
        id: 'cls7',
        subject: 'Biology',
        grade: '9',
        section: 'C'
    },
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
        <BookOpen size={24} className="text-purple-600" /> Assigned Classes
      </h2>

      {classes && classes.length > 0 ? (
        <div className="flex flex-col gap-3 overflow-y-auto pr-2">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center transition-all duration-200 hover:shadow-md"
            >
              <div className="flex-grow">
                <p className="text-sm font-medium text-blue-700 mb-1">
                  <span className="font-bold">{cls.subject}</span>
                </p>
                <div className="flex items-center text-gray-700 text-sm">
                  <Tag size={16} className="text-gray-500 mr-1" />
                  Grade: <span className="font-semibold ml-1">{cls.grade}</span>
                  <Hash size={16} className="text-gray-500 ml-3 mr-1" />
                  Section: <span className="font-semibold ml-1">{cls.section}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-gray-500">
          <BookOpen size={40} className="mb-3 text-gray-400" />
          <p className="text-md font-medium">No classes assigned yet.</p>
        </div>
      )}
    </div>
  );
}

export default AssignedClasses;