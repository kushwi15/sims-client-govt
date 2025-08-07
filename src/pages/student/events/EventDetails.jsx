import React, { useMemo } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';

// **Language Content Object**
const content = {
    en: {
        eventDetails: 'Event Details',
        title: 'Title',
        eventName: 'Event Name',
        description: 'Description',
        eventType: 'Event Type',
        targetAudience: 'Target Audience',
        startDate: 'Start Date',
        endDate: 'End Date',
        status: 'Status',
        close: 'Close',
        na: 'N/A',
        noDescription: 'No description provided.',
    },
    te: {
        eventDetails: 'ఈవెంట్ వివరాలు',
        title: 'శీర్షిక',
        eventName: 'ఈవెంట్ పేరు',
        description: 'వివరణ',
        eventType: 'ఈవెంట్ రకం',
        targetAudience: 'లక్ష్య ప్రేక్షకులను',
        startDate: 'ప్రారంభ తేదీ',
        endDate: 'ముగింపు తేదీ',
        status: 'స్థితి',
        close: 'మూసివేయి',
        na: 'లభ్యం కాలేదు',
        noDescription: 'వివరణ అందించబడలేదు.',
    },
};

function EventDetails({ onClose, eventData }) {
    const { isEnglish } = useLanguage();
    const currentContent = useMemo(() => (isEnglish ? content.en : content.te), [isEnglish]);

    if (!eventData) return null;

    const formatDate = (dateString) => {
        if (!dateString) return currentContent.na;
        const date = new Date(dateString);
        return date.toLocaleDateString();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex justify-center items-center p-4">
            <div className="relative p-6 bg-white w-full max-w-2xl mx-auto rounded-lg shadow-lg">
                {/* Modal Header */}
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-800">{currentContent.eventDetails}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700" aria-label={currentContent.close}>
                        <X size={24} />
                    </button>
                </div>

                {/* Details Body */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.title}</label>
                        <div className="p-2 bg-gray-100 rounded text-sm">{eventData.title || currentContent.na}</div>
                    </div>

                    {/* Event Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.eventName}</label>
                        <div className="p-2 bg-gray-100 rounded text-sm">{eventData.eventName || currentContent.na}</div>
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.description}</label>
                        <div className="p-2 bg-gray-100 rounded text-sm whitespace-pre-wrap">
                            {eventData.description || currentContent.noDescription}
                        </div>
                    </div>

                    {/* Event Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.eventType}</label>
                        <div className="p-2 bg-gray-100 rounded text-sm">
                            {eventData.eventType && eventData.eventType.length > 0
                                ? eventData.eventType.join(', ')
                                : currentContent.na}
                        </div>
                    </div>

                    {/* Target Audience */}
                    <div>
                        <label className="block text-sm font-medium mb-1">{currentContent.targetAudience}</label>
                        <div className="p-2 bg-gray-100 rounded text-sm">
                            {eventData.targetAudience || currentContent.na}
                        </div>
                    </div>

                    {/* Start Date */}
                    <div>
                        <label className="block text-sm font-medium mb-1">{currentContent.startDate}</label>
                        <div className="p-2 bg-gray-100 rounded text-sm">
                            {formatDate(eventData.startDate)}
                        </div>
                    </div>

                    {/* End Date (Optional) */}
                    <div>
                        <label className="block text-sm font-medium mb-1">{currentContent.endDate}</label>
                        <div className="p-2 bg-gray-100 rounded text-sm">
                            {formatDate(eventData.endDate)}
                        </div>
                    </div>

                    {/* Status */}
                    <div>
                        <label className="block text-sm font-medium mb-1">{currentContent.status}</label>
                        <div className="p-2 bg-gray-100 rounded text-sm">
                            {eventData.status || currentContent.na}
                        </div>
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-2 mt-4">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 transition-colors">
                        {currentContent.close}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default EventDetails;