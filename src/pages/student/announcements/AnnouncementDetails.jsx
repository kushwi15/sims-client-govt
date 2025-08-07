// src/components/AnnouncementDetails.jsx
import React, { useMemo } from 'react';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useAnnouncements } from './AnnouncementProvider';
import { useLanguage } from '../../../contexts/LanguageContext'; // Adjust path as needed

// **Language Content Object**
const content = {
  en: {
    modalTitle: 'Announcement Details',
    titleLabel: 'Title',
    contentLabel: 'Content',
    targetAudienceLabel: 'Target Audience',
    startDateLabel: 'Start Date',
    endDateLabel: 'End Date',
    statusLabel: 'Status',
    createdAtLabel: 'Created At',
    closeButton: 'Close',
    targetOptions: [
      { value: 'all', label: 'All' },
      { value: 'all_students', label: 'Students' },
      { value: 'all_parents', label: 'Parents' },
      { value: 'all_teachers', label: 'Teachers' },
      { value: 'staff', label: 'Staff' },
    ],
  },
  te: {
    modalTitle: 'ప్రకటన వివరాలు',
    titleLabel: 'శీర్షిక',
    contentLabel: 'విషయం',
    targetAudienceLabel: 'లక్షిత ప్రేక్షకులు',
    startDateLabel: 'ప్రారంభ తేదీ',
    endDateLabel: 'ముగింపు తేదీ',
    statusLabel: 'స్థితి',
    createdAtLabel: 'సృష్టించబడిన తేదీ',
    closeButton: 'మూసివేయి',
    targetOptions: [
      { value: 'all', label: 'అందరూ' },
      { value: 'all_students', label: 'విద్యార్థులు' },
      { value: 'all_parents', label: 'తల్లిదండ్రులు' },
      { value: 'all_teachers', label: 'ఉపాధ్యాయులు' },
      { value: 'staff', label: 'సిబ్బంది' },
    ],
  },
};

function AnnouncementDetails({ data, onClose }) {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => (isEnglish ? content.en : content.te), [isEnglish]);
  const currentLocale = isEnglish ? 'en-IN' : 'te-IN';

  const [formData] = React.useState({
    ...data,
    target: (data.targetGroups || []).map(t => currentContent.targetOptions.find(option => option.value === t)).filter(Boolean),
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate)
  });

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-[90%] md:w-[600px] max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-semibold mb-4">{currentContent.modalTitle}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{currentContent.titleLabel}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {formData.title}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{currentContent.contentLabel}</label>
            <div className="p-2 bg-gray-100 rounded text-sm whitespace-pre-line">
              {formData.content}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{currentContent.targetAudienceLabel}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {formData.target.map(t => t.label).join(', ')}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{currentContent.startDateLabel}</label>
              <div className="p-2 bg-gray-100 rounded text-sm">
                {formData.startDate.toLocaleDateString(currentLocale)}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{currentContent.endDateLabel}</label>
              <div className="p-2 bg-gray-100 rounded text-sm">
                {formData.endDate.toLocaleDateString(currentLocale)}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{currentContent.statusLabel}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {formData.status}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{currentContent.createdAtLabel}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {new Date(formData.createdAt).toLocaleString(currentLocale)}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">
            {currentContent.closeButton}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AnnouncementDetails;