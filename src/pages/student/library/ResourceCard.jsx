// src/pages/student/library/ResourceCard.jsx
import React, { useMemo } from 'react';
import { FiFileText } from 'react-icons/fi';
import { FaFilePdf, FaRegImage, FaVideo, FaLink, FaEye } from 'react-icons/fa';
import { useLanguage } from '../../../contexts/LanguageContext';

// **Language Content Object**
const content = {
  en: {
    subject: 'Subject:',
    topic: 'Topic:',
    classes: 'Classes:',
    description: 'Description:',
    type: 'Type:',
    viewResource: 'View Resource',
    noUrl: 'No URL available for this resource.',
    noImage: 'No Image',
  },
  te: {
    subject: 'సబ్జెక్ట్:',
    topic: 'అంశం:',
    classes: 'తరగతులు:',
    description: 'వివరణ:',
    type: 'రకం:',
    viewResource: 'వనరును వీక్షించండి',
    noUrl: 'ఈ వనరుకు URL అందుబాటులో లేదు.',
    noImage: 'చిత్రం లేదు',
  },
};

const ResourceCard = ({ resource }) => {
  // Use the language context to get the current language content
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => (isEnglish ? content.en : content.te), [isEnglish]);

  const getTypeIcon = (type) => {
    switch (type) {
      case 'pdf':
        return <FaFilePdf className="text-red-500" />;
      case 'image':
        return <FaRegImage className="text-green-500" />;
      case 'video':
        return <FaVideo className="text-purple-500" />;
      case 'link':
        return <FaLink className="text-blue-500" />;
      default:
        return <FiFileText className="text-gray-500" />;
    }
  };

  const handleViewResource = () => {
    if (resource.url) {
      window.open(resource.url, '_blank');
    } else {
      alert(currentContent.noUrl);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 flex flex-col h-full">
      {/* Card Header with Type Icon and Title */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center">
          {React.cloneElement(getTypeIcon(resource.type), { size: 24, className: 'mr-3' })}
          <h3 className="text-lg font-bold text-gray-800 break-words max-w-[calc(100%-60px)]">{resource.title}</h3>
        </div>
        {/* Placeholder for a preview image/video thumbnail if available */}
        {resource.type === 'image' && resource.url && (
          <img
            src={resource.url}
            alt={resource.title}
            className="w-16 h-16 object-cover rounded-md ml-3"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = `https://placehold.co/600x400/CCCCCC/000000?text=${currentContent.noImage.replace(/\s/g, '%20')}`;
            }}
          />
        )}
      </div>

      {/* Card Body with Details */}
      <div className="p-4 flex-grow space-y-2 text-gray-700 text-sm">
        <p>
          <span className="font-semibold">{currentContent.subject}</span> {resource.subject}
        </p>
        <p>
          <span className="font-semibold">{currentContent.topic}</span> {resource.topic}
        </p>
        <p>
          <span className="font-semibold">{currentContent.classes}</span> {resource.classes.join(', ')}
        </p>
        <p>
          <span className="font-semibold">{currentContent.description}</span>{' '}
          <span className="text-gray-600 text-sm italic">{resource.description}</span>
        </p>
        <p>
          <span className="font-semibold">{currentContent.type}</span>{' '}
          <span className="capitalize">{resource.type}</span>
        </p>
      </div>

      {/* Card Footer with only View/Download Action */}
      <div className="p-4 border-t border-gray-200 flex justify-center mt-auto">
        <button
          onClick={handleViewResource}
          className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-4 py-2 rounded-md text-sm font-medium transition duration-200 flex items-center justify-center w-full"
          title={currentContent.viewResource}
        >
          <FaEye className="mr-2" /> {currentContent.viewResource}
        </button>
      </div>
    </div>
  );
};

export default ResourceCard;