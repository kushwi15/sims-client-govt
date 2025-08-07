import React, { useState, useRef, useCallback, useEffect } from 'react'; // Added useEffect
import { UploadCloud, X, FileText, Image, Video, Link } from 'lucide-react';
import Select from 'react-select';
import { useLanguage } from '../../../contexts/LanguageContext';

const CLOUDINARY_UPLOAD_PRESET = 'sims_development';
const CLOUDINARY_CLOUD_NAME = 'duxyycuty';

// Translation content object
const content = {
  en: {
    addResource: 'Add New Resource',
    editResource: 'Edit Resource',
    title: 'Title',
    titlePlaceholder: 'e.g., Understanding Photosynthesis',
    subject: 'Subject',
    subjectPlaceholder: 'Select subject...',
    topic: 'Topic',
    topicPlaceholder: 'e.g., Cell Structure, Equations',
    classes: 'Useful to Classes',
    classesPlaceholder: 'Select classes...',
    description: 'Description',
    descriptionPlaceholder: 'Briefly describe the resource content.',
    resourceType: 'Resource Type',
    resourceTypePlaceholder: 'Select Type',
    typeOptions: [
      { value: 'pdf', label: 'PDF Document' },
      { value: 'image', label: 'Image' },
      { value: 'video', label: 'Video' },
      { value: 'link', label: 'External Link' }
    ],
    uploadFile: 'Upload File',
    uploadInfo: 'Max file size: 10MB | Supported formats: PDF, JPG, PNG, MP4',
    addFile: 'Add File',
    uploading: 'Uploading...',
    dragDrop: 'Drag and drop a file here, or click to browse',
    onlyOne: 'Only one file allowed',
    uploadedFile: 'Uploaded File:',
    externalUrl: 'External URL',
    urlPlaceholder: 'e.g., https://wikipedia.org/wiki/World_War_II',
    selectType: 'Please select a Resource Type to proceed with file upload or URL input.',
    pdfNote: '* For PDFs, Images, Videos: Upload the file using the section above.',
    linkNote: '* For External Links: Enter the full URL (e.g., \'https://example.com/resource\')',
    cancel: 'Cancel',
    updateResource: 'Update Resource',
    addResourceBtn: 'Add Resource',
    classOptions: Array.from({ length: 10 }, (_, i) => ({ value: `Class ${i + 1}`, label: `Class ${i + 1}` })),
    subjectOptions: [
      'Math', 'Science', 'English', 'History', 'Geography', 'Biology',
      'Chemistry', 'Physics', 'Computer Science', 'Art', 'Music', 'Drama',
    ].map(subject => ({ value: subject, label: subject })),
  },
  te: {
    addResource: 'కొత్త వనరును జోడించండి',
    editResource: 'వనరును సవరించండి',
    title: 'శీర్షిక',
    titlePlaceholder: 'ఉదా: ఫోటోసింథసిస్ అవగాహన',
    subject: 'సబ్జెక్టు',
    subjectPlaceholder: 'విషయాన్ని ఎంచుకోండి...',
    topic: 'అంశం',
    topicPlaceholder: 'ఉదా: సెల్ నిర్మాణం, సమీకరణలు',
    classes: 'ఉపయోగపడే తరగతులు',
    classesPlaceholder: 'తరగతులను ఎంచుకోండి...',
    description: 'వివరణ',
    descriptionPlaceholder: 'వనరులోని విషయాన్ని సంక్షిప్తంగా వివరించండి.',
    resourceType: 'వనరు రకం',
    resourceTypePlaceholder: 'రకాన్ని ఎంచుకోండి',
    typeOptions: [
      { value: 'pdf', label: 'PDF డాక్యుమెంట్' },
      { value: 'image', label: 'చిత్రం' },
      { value: 'video', label: 'వీడియో' },
      { value: 'link', label: 'బాహ్య లింక్' }
    ],
    uploadFile: 'ఫైల్‌ను అప్‌లోడ్ చేయండి',
    uploadInfo: 'గరిష్ట ఫైల్ పరిమాణం: 10MB | మద్దతు ఫార్మాట్లు: PDF, JPG, PNG, MP4',
    addFile: 'ఫైల్ జోడించండి',
    uploading: 'అప్‌లోడ్ అవుతోంది...',
    dragDrop: 'ఫైల్‌ను ఇక్కడ డ్రాగ్ చేసి వదిలేయండి లేదా క్లిక్ చేయండి',
    onlyOne: 'ఒకే ఒక ఫైల్ అనుమతించబడుతుంది',
    uploadedFile: 'అప్‌లోడ్ చేసిన ఫైల్:',
    externalUrl: 'బాహ్య URL',
    urlPlaceholder: 'ఉదా: https://wikipedia.org/wiki/World_War_II',
    selectType: 'ఫైల్ అప్‌లోడ్ లేదా URL కోసం వనరు రకాన్ని ఎంచుకోండి.',
    pdfNote: '* PDFలు, చిత్రాలు, వీడియోల కోసం: పై సెక్షన్‌లో ఫైల్‌ను అప్‌లోడ్ చేయండి.',
    linkNote: '* బాహ్య లింక్‌ల కోసం: పూర్తి URLను నమోదు చేయండి (ఉదా: \'https://example.com/resource\')',
    cancel: 'రద్దు',
    updateResource: 'వనరును నవీకరించండి',
    addResourceBtn: 'వనరును జోడించండి',
    classOptions: Array.from({ length: 10 }, (_, i) => ({ value: `తరగతి ${i + 1}`, label: `తరగతి ${i + 1}` })),
    subjectOptions: [
      'గణితం', 'సైన్స్', 'ఇంగ్లీష్', 'చరిత్ర', 'భూగోళశాస్త్రం', 'జీవశాస్త్రం',
      'రసాయన శాస్త్రం', 'భౌతిక శాస్త్రం', 'కంప్యూటర్ సైన్స్', 'కళ', 'సంగీతం', 'నాటకం',
    ].map(subject => ({ value: subject, label: subject })),
  },
};

const AddEditResourceModal = ({ initialData, onClose, onSave,admin_id }) => {
  const { isEnglish } = useLanguage ? useLanguage() : { isEnglish: true };
  const currentContent = React.useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);

  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    subject: initialData?.subject || '',
    topic: initialData?.topic || '',
    classes: initialData?.classes || [],
    description: initialData?.description || '',
    type: initialData?.type || '',
    url: initialData?.url || '', // This will be used for 'link' type or simulated file name
    admin_id: admin_id,
  });

  // State for uploaded files, initialized based on initialData
  const [uploadedFiles, setUploadedFiles] = useState(() => {
    if (initialData && initialData.url && initialData.type !== 'link') {
      return [{ name: initialData.url, size: 0, type: 'application/octet-stream' }];
    }
    return [];
  });

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const fileInputRef = useRef(null);

  // Use an effect to update uploadedFiles if initialData.url changes for file types
  // This handles cases where the modal is reused without full unmount/mount or initialData changes.
  useEffect(() => {
    if (initialData && initialData.url && initialData.type !== 'link') {
      // Check if the current uploadedFiles already contains this initial file
      const isAlreadyPresent = uploadedFiles.some(file => file.name === initialData.url);
      if (!isAlreadyPresent) {
        setUploadedFiles([{ name: initialData.url, size: 0, type: 'application/octet-stream' }]);
      }
    } else if (initialData && initialData.type === 'link') {
      // If the type is link, clear uploaded files
      setUploadedFiles([]);
    } else {
      // If no initialData or no URL for file type, clear uploaded files
      setUploadedFiles([]);
    }
    // Ensure form data URL is consistent with initialData on mount/update
    setFormData(prev => ({
      ...prev,
      url: initialData?.url || '',
      type: initialData?.type || '',
      title: initialData?.title || '',
      subject: initialData?.subject || '',
      topic: initialData?.topic || '',
      classes: initialData?.classes || [],
      description: initialData?.description || '',
    }));
  }, [initialData]); // Depend on initialData to re-run when it changes

  const subjectOptions = currentContent.subjectOptions;
  const typeOptions = currentContent.typeOptions;
  const classOptions = currentContent.classOptions;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Cloudinary upload function
  const uploadToCloudinary = async (file, resourceType = 'image') => {
    const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    if (!data.secure_url) throw new Error(data.error?.message || 'Upload failed');
    return data.secure_url;
  };

  const handleFileChange = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length > 0) {
      const file = files[0]; // Only allow one file per resource
      let resourceType = 'image';
      if (formData.type === 'pdf') resourceType = 'raw';
      if (formData.type === 'video') resourceType = 'video';
      setUploading(true);
      setUploadError('');
      try {
        const url = await uploadToCloudinary(file, resourceType);
        setUploadedFiles([file]);
        setFormData(prev => ({ ...prev, url }));
      } catch (err) {
        setUploadError(err.message);
        setUploadedFiles([]);
        setFormData(prev => ({ ...prev, url: '' }));
      }
      setUploading(false);
    }
  };

  const handleDrop = useCallback(async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) {
      const file = files[0];
      let resourceType = 'image';
      if (formData.type === 'pdf') resourceType = 'raw';
      if (formData.type === 'video') resourceType = 'video';
      setUploading(true);
      setUploadError('');
      try {
        const url = await uploadToCloudinary(file, resourceType);
        setUploadedFiles([file]);
        setFormData(prev => ({ ...prev, url }));
      } catch (err) {
        setUploadError(err.message);
        setUploadedFiles([]);
        setFormData(prev => ({ ...prev, url: '' }));
      }
      setUploading(false);
    }
  }, [formData.type]);

  const handleDragOver = useCallback((event) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const handleRemoveFile = (fileName) => {
    setUploadedFiles([]);
    setFormData(prev => ({ ...prev, url: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.type !== 'link' && !formData.url) {
      setUploadError('Please upload a file.');
      return;
    }
    onSave(formData);
  };

  const getFileTypeIcon = (type) => {
    switch (type) {
      case 'pdf': return <FileText size={20} className="text-red-500" />;
      case 'image': return <Image size={20} className="text-blue-500" />;
      case 'video': return <Video size={20} className="text-green-500" />;
      case 'link': return <Link size={20} className="text-purple-500" />;
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center border-b p-4 flex-shrink-0">
          <h2 className="text-xl font-semibold text-gray-800">
            {initialData ? currentContent.editResource : currentContent.addResource}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-grow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.title}</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder={currentContent.titlePlaceholder}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.subject}</label>
              <Select
                options={subjectOptions}
                value={subjectOptions.find(opt => opt.value === formData.subject)}
                onChange={(selected) => setFormData({ ...formData, subject: selected.value })}
                placeholder={currentContent.subjectPlaceholder}
                className="basic-single"
                classNamePrefix="select"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.topic}</label>
            <input
              type="text"
              name="topic"
              value={formData.topic}
              onChange={handleInputChange}
              placeholder={currentContent.topicPlaceholder}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.classes}</label>
            <Select
              isMulti
              options={classOptions}
              value={classOptions.filter(opt => formData.classes.includes(opt.value))}
              onChange={(selected) => setFormData({
                ...formData,
                classes: selected.map(opt => opt.value)
              })}
              placeholder={currentContent.classesPlaceholder}
              className="basic-multi-select"
              classNamePrefix="select"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.description}</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder={currentContent.descriptionPlaceholder}
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="border-t pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.resourceType}</label>
                <Select
                  options={typeOptions}
                  value={typeOptions.find(opt => opt.value === formData.type)}
                  onChange={(selected) => {
                    setFormData({ ...formData, type: selected.value, url: '' });
                    setUploadedFiles([]);
                  }}
                  placeholder={currentContent.resourceTypePlaceholder}
                  className="basic-single"
                  classNamePrefix="select"
                />
              </div>
              {/* Conditional rendering based on resource type */}
              {formData.type === 'link' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.externalUrl}</label>
                  <div className="relative">
                    <input
                      type="text"
                      name="url"
                      value={formData.url}
                      onChange={handleInputChange}
                      placeholder={currentContent.urlPlaceholder}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                    <Link className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  </div>
                </div>
              ) : (formData.type && formData.type !== 'link') ? (
                <div className="col-span-full">
                  <label className="block text-sm font-medium text-gray-700 mb-2">{currentContent.uploadFile}</label>
                  <p className="text-xs text-gray-500 mb-3">{currentContent.uploadInfo}</p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current.click()}
                    className="mb-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg flex items-center shadow-sm transition duration-300 ease-in-out"
                    disabled={uploading}
                  >
                    <UploadCloud className="mr-2 text-xl" />
                    {uploading ? currentContent.uploading : currentContent.addFile}
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept={
                      formData.type === 'pdf' ? '.pdf' :
                      formData.type === 'image' ? '.jpg,.jpeg,.png,.gif' :
                      formData.type === 'video' ? '.mp4,.mov,.avi,.mkv' :
                      '*/*'
                    }
                    disabled={uploading}
                  />
                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onClick={() => !uploading && fileInputRef.current.click()}
                    className={`border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 transition duration-200 ease-in-out ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
                  >
                    <UploadCloud className="mx-auto text-gray-400 mb-3" size={48} />
                    <p className="text-gray-600 mb-1">{currentContent.dragDrop}</p>
                    <p className="text-sm text-gray-500">{currentContent.onlyOne}</p>
                  </div>
                  {uploadError && <div className="text-red-500 text-xs mt-2">{uploadError}</div>}
                  {uploadedFiles.length > 0 && formData.url && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-medium text-gray-700">{currentContent.uploadedFile}</p>
                      <div className="flex items-center justify-between bg-gray-100 p-2 rounded-md">
                        <span className="text-sm text-gray-800 flex items-center">
                          {getFileTypeIcon(formData.type)}
                          <span className="ml-2">{uploadedFiles[0].name}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(uploadedFiles[0].name)}
                          className="text-gray-500 hover:text-red-600 ml-2"
                          disabled={uploading}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="col-span-full text-sm text-gray-500 flex items-center justify-center p-4 border rounded-md bg-gray-50">
                  {currentContent.selectType}
                </div>
              )}
            </div>
            <div className="text-xs text-gray-500 mt-4 col-span-full">
              <p>{currentContent.pdfNote}</p>
              <p>{currentContent.linkNote}</p>
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              {currentContent.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              disabled={uploading}
            >
              {initialData ? currentContent.updateResource : currentContent.addResourceBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditResourceModal;