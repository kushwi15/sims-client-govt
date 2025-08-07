// src/components/AnnouncementDetails.jsx
import React from 'react';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useLanguage } from '../../../contexts/LanguageContext';

const targetOptionsEn = [
  { value: 'all', label: 'All' },
  { value: 'students', label: 'Students' },
  { value: 'parents', label: 'Parents' },
  { value: 'teachers', label: 'Teachers' },
  { value: 'staff', label: 'Staff' }
];
const targetOptionsTe = [
  { value: 'all', label: 'అన్ని' },
  { value: 'students', label: 'విద్యార్థులు' },
  { value: 'parents', label: 'తల్లిదండ్రులు' },
  { value: 'teachers', label: 'ఉపాధ్యాయులు' },
  { value: 'staff', label: 'సిబ్బంది' }
];


function AnnouncementDetails({ data, onClose }) {
  const { isEnglish } = useLanguage();
  const content = {
    en: {
      details: 'Announcement Details',
      title: 'Title',
      content: 'Content',
      targetAudience: 'Target Audience',
      startDate: 'Start Date',
      endDate: 'End Date',
      status: 'Status',
      createdAt: 'Created At',
      close: 'Close',
      all: 'All',
      students: 'Students',
      parents: 'Parents',
      teachers: 'Teachers',
      staff: 'Staff',
    },
    te: {
      details: 'ప్రకటన వివరాలు',
      title: 'శీర్షిక',
      content: 'విషయం',
      targetAudience: 'లక్ష్య ప్రేక్షకులు',
      startDate: 'ప్రారంభ తేదీ',
      endDate: 'ముగింపు తేదీ',
      status: 'స్థితి',
      createdAt: 'సృష్టించిన తేదీ',
      close: 'మూసివేయి',
      all: 'అన్ని',
      students: 'విద్యార్థులు',
      parents: 'తల్లిదండ్రులు',
      teachers: 'ఉపాధ్యాయులు',
      staff: 'సిబ్బంది',
    },
  };
  const t = (key) => content[isEnglish ? 'en' : 'te'][key];
  const targetOptions = isEnglish ? targetOptionsEn : targetOptionsTe;
  const [formData] = React.useState({
    ...data,
    target: data.target.map(t => {
      const option = targetOptions.find(opt => opt.value === t.toLowerCase());
      return option || { value: t.toLowerCase(), label: t };
    }),
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate)
  });

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-[90%] md:w-[600px] max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-semibold mb-4">{t('details')}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('title')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {formData.title}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('content')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm whitespace-pre-line">
              {formData.content}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('targetAudience')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {formData.target.map(targ => t(targ.value) ? t(targ.value) : targ.label).join(', ')}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('startDate')}</label>
              <div className="p-2 bg-gray-100 rounded text-sm">
                {formData.startDate.toLocaleDateString()}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('endDate')}</label>
              <div className="p-2 bg-gray-100 rounded text-sm">
                {formData.endDate.toLocaleDateString()}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('status')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {formData.status}
            </div>
          </div>

          {formData.createdAt && (
            <div>
              <label className="block text-sm font-medium mb-1">{t('createdAt')}</label>
              <div className="p-2 bg-gray-100 rounded text-sm">
                {new Date(formData.createdAt).toLocaleString()}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AnnouncementDetails;