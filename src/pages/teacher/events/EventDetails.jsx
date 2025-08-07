import React from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';

function EventDetails({ onClose, eventData }) {
  const { isEnglish } = useLanguage();
  const content = {
    en: {
      eventDetails: 'Event Details',
      title: 'Title',
      eventName: 'Event Name',
      description: 'Description',
      noDescription: 'No description provided.',
      eventType: 'Event Type',
      targetAudience: 'Target Audience',
      startDate: 'Start Date',
      endDate: 'End Date',
      status: 'Status',
      close: 'Close',
      na: 'N/A'
    },
    te: {
      eventDetails: 'ఈవెంట్ వివరాలు',
      title: 'శీర్షిక',
      eventName: 'ఈవెంట్ పేరు',
      description: 'వివరణ',
      noDescription: 'వివరణ అందుబాటులో లేదు.',
      eventType: 'ఈవెంట్ రకం',
      targetAudience: 'టార్గెట్ ఆడియెన్స్',
      startDate: 'ప్రారంభ తేదీ',
      endDate: 'ముగింపు తేదీ',
      status: 'స్థితి',
      close: 'మూసివేయి',
      na: 'వర్తించదు'
    }
  };

  const t = (key) => content[isEnglish ? 'en' : 'te'][key];

  if (!eventData) return null;

  const formatDate = (dateString) => {
    if (!dateString) return t('na');
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex justify-center items-center p-4">
      <div className="relative p-6 bg-white w-full max-w-2xl mx-auto rounded-lg shadow-lg">
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">{t('eventDetails')}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        {/* Details Body */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('title')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">{eventData.title || t('na')}</div>
          </div>

          {/* Event Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('eventName')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">{eventData.eventName || t('na')}</div>
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('description')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm whitespace-pre-wrap">
              {eventData.description || t('noDescription')}
            </div>
          </div>

          {/* Event Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('eventType')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {eventData.eventType && eventData.eventType.length > 0 ? 
                eventData.eventType.join(', ') : t('na')}
            </div>
          </div>

          {/* Target Audience */}
          <div>
            <label className="block text-sm font-medium mb-1">{t('targetAudience')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {eventData.targetAudience || t('na')}
            </div>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-sm font-medium mb-1">{t('startDate')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {formatDate(eventData.startDate)}
            </div>
          </div>

          {/* End Date (Optional) */}
          <div>
            <label className="block text-sm font-medium mb-1">{t('endDate')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {formatDate(eventData.endDate)}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium mb-1">{t('status')}</label>
            <div className="p-2 bg-gray-100 rounded text-sm">
              {eventData.status || t('na')}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">{t('close')}</button>
        </div>
      </div>
    </div>
  );
}

export default EventDetails;