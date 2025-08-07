import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';
// Translation content object
const content = {
  en: {
    addResource: 'Add New Resource',
    editResource: 'Edit Resource',
    title: 'Title',
    titlePlaceholder: 'e.g., Understanding Photosynthesis',
    subject: 'Subject',
    selectSubject: 'Select subject...',
    topic: 'Topic',
    topicPlaceholder: 'e.g., Cell Structure, Equations',
    classes: 'Useful to Classes',
    selectClasses: 'Select classes...',
    description: 'Description',
    descriptionPlaceholder: 'Briefly describe the resource content.',
    resourceType: 'Resource Type',
    selectType: 'Select Type',
    externalUrl: 'External URL',
    urlPlaceholder: 'e.g., https://wikipedia.org/wiki/World_War_II',
    uploadFile: 'Upload File',
    maxFile: 'Max file size: 10MB | Supported formats: PDF, JPG, PNG, MP4',
    addFile: 'Add File',
    uploading: 'Uploading...',
    dragDrop: 'Drag and drop a file here, or click to browse',
    onlyOne: 'Only one file allowed',
    uploadedFile: 'Uploaded File:',
    pleaseSelectType: 'Please select a Resource Type to proceed with file upload or URL input.',
    pdf: 'PDF Document',
    image: 'Image',
    video: 'Video',
    link: 'External Link',
    cancel: 'Cancel',
    updateResource: 'Update Resource',
    addResourceBtn: 'Add Resource',
    fileHelp1: '* For PDFs, Images, Videos: Upload the file using the section above.',
    fileHelp2: '* For External Links: Enter the full URL (e.g., \'https://example.com/resource\')',
  },
  te: {
    addResource: 'కొత్త వనరును జోడించండి',
    editResource: 'వనరును సవరించండి',
    title: 'శీర్షిక',
    titlePlaceholder: 'ఉదా: ఫోటోసింథసిస్ అవగాహన',
    subject: 'సబ్జెక్టు',
    selectSubject: 'విషయాన్ని ఎంచుకోండి...',
    topic: 'అంశం',
    topicPlaceholder: 'ఉదా: సెల్ నిర్మాణం, సమీకరణలు',
    classes: 'తరగతులకు ఉపయోగపడే',
    selectClasses: 'తరగతులను ఎంచుకోండి...',
    description: 'వివరణ',
    descriptionPlaceholder: 'వనరుల విషయాన్ని సంక్షిప్తంగా వివరించండి.',
    resourceType: 'వనరు రకం',
    selectType: 'రకాన్ని ఎంచుకోండి',
    externalUrl: 'బాహ్య URL',
    urlPlaceholder: 'ఉదా: https://wikipedia.org/wiki/World_War_II',
    uploadFile: 'ఫైల్‌ను అప్‌లోడ్ చేయండి',
    maxFile: 'గరిష్ట ఫైల్ పరిమాణం: 10MB | మద్దతు ఫార్మాట్లు: PDF, JPG, PNG, MP4',
    addFile: 'ఫైల్ జోడించండి',
    uploading: 'అప్‌లోడ్ అవుతోంది...',
    dragDrop: 'ఫైల్‌ను ఇక్కడ డ్రాగ్ చేసి వదిలేయండి లేదా బ్రౌజ్ చేయడానికి క్లిక్ చేయండి',
    onlyOne: 'ఒకే ఒక ఫైల్ అనుమతించబడింది',
    uploadedFile: 'అప్‌లోడ్ చేసిన ఫైల్:',
    pleaseSelectType: 'ఫైల్ అప్‌లోడ్ లేదా URL కోసం వనరు రకాన్ని ఎంచుకోండి.',
    pdf: 'PDF డాక్యుమెంట్',
    image: 'చిత్రం',
    video: 'వీడియో',
    link: 'బాహ్య లింక్',
    cancel: 'రద్దు చేయండి',
    updateResource: 'వనరును నవీకరించండి',
    addResourceBtn: 'వనరును జోడించండి',
    fileHelp1: '* PDFలు, చిత్రాలు, వీడియోల కోసం: పై సెక్షన్‌లో ఫైల్‌ను అప్‌లోడ్ చేయండి.',
    fileHelp2: '* బాహ్య లింక్‌ల కోసం: పూర్తి URLను నమోదు చేయండి (ఉదా: \'https://example.com/resource\')',
  },
};
import { UploadCloud, X, FileText, Image, Video, Link } from 'lucide-react';
import Select from 'react-select';

const CLOUDINARY_UPLOAD_PRESET = 'sims_development';
const CLOUDINARY_CLOUD_NAME = 'duxyycuty';

const AddEditResourceModal = ({ initialData, onClose, onSave }) => { // Removed classOptions prop
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    subject: initialData?.subject || '',
    topic: initialData?.topic || '',
    classes: initialData?.classes || [],
    description: initialData?.description || '',
    type: initialData?.type || '',
    url: initialData?.url || '', // This will be used for 'link' type or simulated file name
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

  const { isEnglish } = useLanguage ? useLanguage() : { isEnglish: true };
  const t = React.useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);

  const subjectOptions = [
    isEnglish ? 'Math' : 'గణితం',
    isEnglish ? 'Science' : 'సైన్స్',
    isEnglish ? 'English' : 'ఇంగ్లీష్',
    isEnglish ? 'History' : 'చరిత్ర',
    isEnglish ? 'Geography' : 'భూగోళ శాస్త్రం',
    isEnglish ? 'Biology' : 'జీవశాస్త్రం',
    isEnglish ? 'Chemistry' : 'రసాయన శాస్త్రం',
    isEnglish ? 'Physics' : 'భౌతిక శాస్త్రం',
    isEnglish ? 'Computer Science' : 'కంప్యూటర్ సైన్స్',
    isEnglish ? 'Art' : 'కళ',
    isEnglish ? 'Music' : 'సంగీతం',
    isEnglish ? 'Drama' : 'నాటకం',
  ].map(subject => ({ value: subject, label: subject }));

  const typeOptions = [
    { value: 'pdf', label: t.pdf },
    { value: 'image', label: t.image },
    { value: 'video', label: t.video },
    { value: 'link', label: t.link }
  ];

  // Dynamically generate class options from 1 to 10
  const classOptions = Array.from({ length: 10 }, (_, i) => ({
    value: isEnglish ? `Class ${i + 1}` : `తరగతి ${i + 1}`,
    label: isEnglish ? `Class ${i + 1}` : `తరగతి ${i + 1}`
  }));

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
            {initialData ? t.editResource : t.addResource}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-grow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.title}</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder={t.titlePlaceholder}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.subject}</label>
              <Select
                options={subjectOptions}
                value={subjectOptions.find(opt => opt.value === formData.subject)}
                onChange={(selected) => setFormData({ ...formData, subject: selected.value })}
                placeholder={t.selectSubject}
                className="basic-single"
                classNamePrefix="select"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.topic}</label>
            <input
              type="text"
              name="topic"
              value={formData.topic}
              onChange={handleInputChange}
              placeholder={t.topicPlaceholder}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.classes}</label>
            <Select
              isMulti
              options={classOptions}
              value={classOptions.filter(opt => formData.classes.includes(opt.value))}
              onChange={(selected) => setFormData({
                ...formData,
                classes: selected.map(opt => opt.value)
              })}
              placeholder={t.selectClasses}
              className="basic-multi-select"
              classNamePrefix="select"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.description}</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder={t.descriptionPlaceholder}
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="border-t pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.resourceType}</label>
                <Select
                  options={typeOptions}
                  value={typeOptions.find(opt => opt.value === formData.type)}
                  onChange={(selected) => {
                    setFormData({ ...formData, type: selected.value, url: '' }); // Clear URL when type changes
                    setUploadedFiles([]); // Clear uploaded files when type changes
                  }}
                  placeholder={t.selectType}
                  className="basic-single"
                  classNamePrefix="select"
                />
              </div>

              {/* Conditional rendering based on resource type */}
              {formData.type === 'link' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.externalUrl}</label>
                  <div className="relative">
                    <input
                      type="text"
                      name="url"
                      value={formData.url}
                      onChange={handleInputChange}
                    placeholder={t.urlPlaceholder}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                    <Link className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  </div>
                </div>
              ) : (formData.type && formData.type !== 'link') ? (
                <div className="col-span-full">
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t.uploadFile}</label>
                  <p className="text-xs text-gray-500 mb-3">{t.maxFile}</p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current.click()}
                    className="mb-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg flex items-center shadow-sm transition duration-300 ease-in-out"
                    disabled={uploading}
                  >
                    <UploadCloud className="mr-2 text-xl" />
                    {uploading ? t.uploading : t.addFile}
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
                    <p className="text-gray-600 mb-1">{t.dragDrop}</p>
                    <p className="text-sm text-gray-500">{t.onlyOne}</p>
                  </div>
                  {uploadError && <div className="text-red-500 text-xs mt-2">{uploadError}</div>}
                  {uploadedFiles.length > 0 && formData.url && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-medium text-gray-700">{t.uploadedFile}</p>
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
                  {t.pleaseSelectType}
                </div>
              )}
            </div>

            <div className="text-xs text-gray-500 mt-4 col-span-full">
              <p>{t.fileHelp1}</p>
              <p>{t.fileHelp2}</p>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              disabled={uploading}
            >
              {initialData ? t.updateResource : t.addResourceBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditResourceModal;