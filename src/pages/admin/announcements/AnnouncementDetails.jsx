import React, { useState } from 'react';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';
import { useAnnouncements } from './AnnouncementProvider';
import { useLanguage } from '../../../contexts/LanguageContext';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development

function AnnouncementDetails({ data, editable = false, onClose }) {
  const { handleUpdateAnnouncement } = useAnnouncements();
  const { isEnglish } = useLanguage();

  const content = {
    en: {
      editAnnouncement: 'Edit Announcement',
      announcementDetails: 'Announcement Details',
      titleLabel: 'Title *',
      titleRequired: 'Title is required',
      contentLabel: 'Content *',
      contentRequired: 'Content is required',
      targetLabel: 'Target Audience *',
      targetRequired: 'At least one target is required',
      targetPlaceholder: 'Select Target Audience',
      startDateLabel: 'Start Date *',
      startDateRequired: 'Start date is required',
      endDateLabel: 'End Date *',
      endDateRequired: 'End date is required',
      endDateAfterStart: 'End date must be after start date',
      statusLabel: 'Status',
      statusActive: 'Active',
      statusDraft: 'Draft',
      statusExpired: 'Expired',
      createdAtLabel: 'Created At',
      close: 'Close',
      saveChanges: 'Save Changes',
      all: 'All',
      students: 'Students',
      teachers: 'Teachers',
      parents: 'Parents',
      staff: 'Staff'
    },
    te: {
      editAnnouncement: 'ప్రకటనను సవరించండి',
      announcementDetails: 'ప్రకటన వివరాలు',
      titleLabel: 'శీర్షిక *',
      titleRequired: 'శీర్షిక అవసరం',
      contentLabel: 'సబ్జెక్టు *',
      contentRequired: 'విషయం అవసరం',
      targetLabel: 'లక్ష్య ప్రేక్షకులు *',
      targetRequired: 'కనీసం ఒక లక్ష్యం అవసరం',
      targetPlaceholder: 'లక్ష్య ప్రేక్షకులని ఎంచుకోండి',
      startDateLabel: 'ప్రారంభ తేదీ *',
      startDateRequired: 'ప్రారంభ తేదీ అవసరం',
      endDateLabel: 'ముగింపు తేదీ *',
      endDateRequired: 'ముగింపు తేదీ అవసరం',
      endDateAfterStart: 'ముగింపు తేదీ ప్రారంభ తేదీ తర్వాత ఉండాలి',
      statusLabel: 'స్థితి',
      statusActive: 'క్రియాశీల',
      statusDraft: 'డ్రాఫ్ట్',
      statusExpired: 'గడువు ముగిసింది',
      createdAtLabel: 'సృష్టించినది',
      close: 'మూసివేయండి',
      saveChanges: 'మార్పులను సేవ్ చేయండి',
      all: 'అందరూ',
      students: 'విద్యార్థులు',
      teachers: 'ఉపాధ్యాయులు',
      parents: 'తల్లిదండ్రులు',
      staff: 'సిబ్బంది'
    }
  };

  const t = (key) => content[isEnglish ? 'en' : 'te'][key];

  const targetOptions = [
    { value: 'all', label: t('all') },
    { value: 'all_students', label: t('students') },
    { value: 'all_teachers', label: t('teachers') },
    { value: 'all_parents', label: t('parents') },
    { value: 'staff', label: t('staff') }
  ];

  const [formData, setFormData] = useState({
    title: data.title,
    content: data.content,
    target: (data.targetGroups || []).map(t => targetOptions.find(option => option.value === t)),
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate),
    status: data.status
  });

  const [errors, setErrors] = useState({});

  // Initialize form data
  React.useEffect(() => {
    if (data) {
      setFormData({
        title: data.title,
        content: data.content,
        target: (data.targetGroups || []).map(t => targetOptions.find(option => option.value === t)),
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        status: data.status
      });
    }
  }, [data, isEnglish]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = t('titleRequired');
    if (!formData.content.trim()) newErrors.content = t('contentRequired');
    if (formData.target.length === 0) newErrors.target = t('targetRequired');
    if (!formData.startDate) newErrors.startDate = t('startDateRequired');
    if (!formData.endDate) newErrors.endDate = t('endDateRequired');
    if (formData.endDate < formData.startDate) newErrors.endDate = t('endDateAfterStart');

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleTargetChange = (selected) => {
    setFormData(prev => ({ ...prev, target: selected }));
    setErrors(prev => ({ ...prev, target: '' }));
  };

  const handleSubmit = async() => {
    if (!validateForm()) return;

    try {
      const token = JSON.parse(localStorage.getItem('authToken'));
      const updatedAnnouncement = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        target: formData.target.map(t => t.value),
        startDate: formData.startDate.toISOString().split('T')[0],
        endDate: formData.endDate.toISOString().split('T')[0],
        status: formData.status,
      };

      await axios.put(`${API_BASE_URL}/api/announcements/${data._id}`, updatedAnnouncement,{
        headers: { Authorization: `Bearer ${token}` }
      });
      handleUpdateAnnouncement(updatedAnnouncement);
      onClose();
    } catch (error) {
      console.error('Error updating announcement:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-[90%] md:w-[600px] max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-semibold mb-4">
          {editable ? t('editAnnouncement') : t('announcementDetails')}
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('titleLabel')}</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              disabled={!editable}
              className={`p-2 border rounded w-full ${errors.title ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('contentLabel')}</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              rows="4"
              disabled={!editable}
              className={`p-2 border rounded w-full ${errors.content ? 'border-red-500' : 'border-gray-300'}`}
            ></textarea>
            {errors.content && <p className="text-red-500 text-sm mt-1">{errors.content}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('targetLabel')}</label>
            <Select
              name="target"
              isMulti
              options={targetOptions}
              value={formData.target}
              onChange={handleTargetChange}
              classNamePrefix="react-select"
              isDisabled={!editable}
              className={`${errors.target ? 'border-red-500 rounded' : ''}`}
              placeholder={t('targetPlaceholder')}
            />
            {errors.target && <p className="text-red-500 text-sm mt-1">{errors.target}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('startDateLabel')}</label>
              <DatePicker
                selected={formData.startDate}
                onChange={(date) => {
                  setFormData(prev => ({ ...prev, startDate: date }));
                  setErrors(prev => ({ ...prev, startDate: '' }));
                }}
                disabled={!editable}
                className={`p-2 border rounded w-full ${errors.startDate ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.startDate && <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('endDateLabel')}</label>
              <DatePicker
                selected={formData.endDate}
                onChange={(date) => {
                  setFormData(prev => ({ ...prev, endDate: date }));
                  setErrors(prev => ({ ...prev, endDate: '' }));
                }}
                minDate={formData.startDate}
                disabled={!editable}
                className={`p-2 border rounded w-full ${errors.endDate ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.endDate && <p className="text-red-500 text-sm mt-1">{errors.endDate}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('statusLabel')}</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={!editable}
              className="p-2 border rounded w-full"
            >
              <option value="active">{t('statusActive')}</option>
              <option value="draft">{t('statusDraft')}</option>
              <option value="expired">{t('statusExpired')}</option>
            </select>
          </div>

          {!editable && (
            <div>
              <label className="block text-sm font-medium mb-1">{t('createdAtLabel')}</label>
              <div className="p-2 bg-gray-100 rounded text-sm">
                {new Date(data.createdAt).toLocaleString()}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">{t('close')}</button>
          {editable && (
            <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded">
              {t('saveChanges')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnnouncementDetails;