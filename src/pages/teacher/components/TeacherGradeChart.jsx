import React from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Award } from 'lucide-react'; // Icon for grades


// Translation content for English and Telugu
const content = {
  en: {
    title: 'Student Grades Overview',
    subtitle: 'Average grades per class',
    noData: 'No Data',
    grade: 'Grade',
  },
  te: {
    title: 'విద్యార్థుల గ్రేడ్ అవలోకనం',
    subtitle: 'ప్రతి తరగతికి సగటు గ్రేడ్‌లు',
    noData: 'డేటా లేదు',
    grade: 'గ్రేడ్',
  }
};

// Default data in case no data is provided
const defaultData = [
  {
    name: content.en.noData, // Will be translated below
    grade: 0,
  }
];

function TeacherGradeChart({ data = [] }) {
  const { isEnglish } = useLanguage();
  const t = (key) => content[isEnglish ? 'en' : 'te'][key];
  // Use provided data or default data
  const chartData = data.length > 0
    ? data.map(d => ({ ...d, name: d.name }))
    : [{ name: t('noData'), grade: 0 }];

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Award size={24} className="text-blue-600" /> {t('title')}
      </h2>
      <p className="text-sm text-gray-600 mb-4">{t('subtitle')}</p>
      <div className="flex-grow w-full h-full"> {/* Ensure responsive container fills parent */}
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} className="text-xs text-gray-600" />
            <YAxis axisLine={false} tickLine={false} className="text-xs text-gray-600" domain={[0, 100]} />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}
              labelStyle={{ fontWeight: 'bold', color: '#333' }}
              itemStyle={{ color: '#555' }}
              formatter={(value) => [`${value}%`, t('grade')]}
            />
            <Bar dataKey="grade" fill="#4f46e5" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default TeacherGradeChart;
