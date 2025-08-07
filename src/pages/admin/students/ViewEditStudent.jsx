// ViewEditStudent.jsx
import React, { useState, useEffect, useMemo } from 'react';
import Select from 'react-select';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import {
  Plus, X, Calendar, Venus, Briefcase, School, Paperclip, FileText, Image,
  Edit, Download, User, IdCard, Mail, Phone, Hash, BookOpen, Home, Key, Users
} from 'lucide-react';
import { classAPI } from '../../../services/api';
import axios from 'axios';
import { useLanguage } from '../../../contexts/LanguageContext';

const content = {
  en: {
    selectGender: 'Select Gender',
    male: 'Male',
    female: 'Female',
    other: 'Other',
    currentStudent: 'Current Student',
    migratedStudent: 'Migrated Student',
    addStudent: 'Add New Student',
    editStudentDetails: 'Edit Student Details',
    viewStudentDetails: 'View Student Details',
    admissionNo: 'Admission No.',
    admissionNoRequired: 'Admission No. is required',
    studentId: 'Student ID',
    studentIdRequired: 'Student ID is required',
    password: 'Password',
    passwordRequired: 'Password is required',
    passwordLengthError: 'Password must be at least 6 characters long',
    newPasswordOptional: 'New Password (optional)',
    newPasswordLengthError: 'New password must be at least 6 characters long',
    fullName: 'Full Name',
    nameRequired: 'Name is required',
    rollNumber: 'Roll Number',
    rollNumberExists: 'Roll Number already exists',
    section: 'Section',
    class: 'Class',
    classRequired: 'Class is required',
    parent: 'Parent',
    parentRequired: 'Parent is required',
    selectParent: 'Select Parent by Name or User ID',
    address: 'Address',
    addressRequired: 'Address is required',
    gender: 'Gender',
    genderRequired: 'Gender is required',
    dateOfBirth: 'Date of Birth',
    dateOfBirthRequired: 'Date of Birth is required',
    studentType: 'Student Type',
    previousSchoolName: 'Previous School Name',
    previousSchoolNameRequired: 'Previous School Name is required for Migrated Students',
    previousSchoolAddress: 'Previous School Address',
    previousSchoolAddressRequired: 'Previous School Address is required for Migrated Students',
    previousSchoolStartDate: 'Previous School Start Date',
    previousSchoolStartDateRequired: 'Previous School Start Date is required for Migrated Students',
    previousSchoolEndDate: 'Previous School End Date',
    previousSchoolEndDateRequired: 'Previous School End Date is required for Migrated Students',
    documents: 'Documents',
    dragAndDrop: 'Drag & drop or click to upload',
    dragAndDropDocuments: 'Drag & drop or click to upload documents',
    cancel: 'Cancel',
    close: 'Close',
    save: 'Save',
    hide: 'Hide',
    show: 'Show',
    admissionNoExists: 'Admission No. already exists',
    studentIdExists: 'Student ID already exists',
    errorUploadingDocuments: 'Error uploading documents: ',
    selectedParentId: 'Selected Parent User ID: ',
  },
  te: {
    selectGender: 'లింగాన్ని ఎంచుకోండి',
    male: 'పురుషుడు',
    female: 'స్త్రీ',
    other: 'ఇతర',
    currentStudent: 'ప్రస్తుత విద్యార్థి',
    migratedStudent: 'వచ్చి చేరిన విద్యార్థి',
    addStudent: 'కొత్త విద్యార్థిని చేర్చండి',
    editStudentDetails: 'విద్యార్థి వివరాలను సవరించండి',
    viewStudentDetails: 'విద్యార్థి వివరాలను చూడండి',
    admissionNo: 'అడ్మిషన్ నెం.',
    admissionNoRequired: 'అడ్మిషన్ నెం. తప్పనిసరి',
    studentId: 'విద్యార్థి ఐడి',
    studentIdRequired: 'విద్యార్థి ఐడి తప్పనిసరి',
    password: 'పాస్‌వర్డ్',
    passwordRequired: 'పాస్‌వర్డ్ తప్పనిసరి',
    passwordLengthError: 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి',
    newPasswordOptional: 'కొత్త పాస్‌వర్డ్ (ఐచ్ఛికం)',
    newPasswordLengthError: 'కొత్త పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి',
    fullName: 'పూర్తి పేరు',
    nameRequired: 'పేరు తప్పనిసరి',
    rollNumber: 'రోల్ నెం',
    rollNumberExists: 'రోల్ నెం ఇప్పటికే ఉంది',
    section: 'సెక్షన్',
    class: 'తరగతి',
    classRequired: 'తరగతి తప్పనిసరి',
    parent: 'తల్లిదండ్రులు',
    parentRequired: 'తల్లిదండ్రులు తప్పనిసరి',
    selectParent: 'పేరు లేదా యూజర్ ఐడి ద్వారా తల్లిదండ్రులను ఎంచుకోండి',
    address: 'చిరునామా',
    addressRequired: 'చిరునామా తప్పనిసరి',
    gender: 'లింగం',
    genderRequired: 'లింగం తప్పనిసరి',
    dateOfBirth: 'పుట్టిన తేదీ',
    dateOfBirthRequired: 'పుట్టిన తేదీ తప్పనిసరి',
    studentType: 'విద్యార్థి రకం',
    previousSchoolName: 'పాత పాఠశాల పేరు',
    previousSchoolNameRequired: 'వచ్చి చేరిన విద్యార్థులకు పాత పాఠశాల పేరు తప్పనిసరి',
    previousSchoolAddress: 'పాత పాఠశాల చిరునామా',
    previousSchoolAddressRequired: 'వచ్చి చేరిన విద్యార్థులకు పాత పాఠశాల చిరునామా తప్పనిసరి',
    previousSchoolStartDate: 'పాత పాఠశాల ప్రారంభ తేదీ',
    previousSchoolStartDateRequired: 'వచ్చి చేరిన విద్యార్థులకు పాత పాఠశాల ప్రారంభ తేదీ తప్పనిసరి',
    previousSchoolEndDate: 'పాత పాఠశాల ముగింపు తేదీ',
    previousSchoolEndDateRequired: 'వచ్చి చేరిన విద్యార్థులకు పాత పాఠశాల ముగింపు తేదీ తప్పనిసరి',
    documents: 'పత్రాలు',
    dragAndDrop: 'లాగి వదలండి లేదా అప్‌లోడ్ చేయడానికి క్లిక్ చేయండి',
    dragAndDropDocuments: 'లాగి వదలండి లేదా పత్రాలను అప్‌లోడ్ చేయడానికి క్లిక్ చేయండి',
    cancel: 'రద్దు చేయండి',
    close: 'మూసివేయి',
    save: 'సేవ్ చేయండి',
    hide: 'దాచు',
    show: 'చూపు',
    admissionNoExists: 'అడ్మిషన్ నెం. ఇప్పటికే ఉంది',
    studentIdExists: 'విద్యార్థి ఐడి ఇప్పటికే ఉంది',
    errorUploadingDocuments: 'పత్రాలను అప్‌లోడ్ చేయడంలో లోపం: ',
    selectedParentId: 'ఎంచుకున్న తల్లిదండ్రుల యూజర్ ఐడి: ',
  },
};

const ViewEditStudent = ({ onClose, onSave, data, editable = false, existingStudents, uploadFile, parentOptions = [] }) => {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);

  const GENDER_OPTIONS = useMemo(() => [
    { value: '', label: currentContent.selectGender },
    { value: 'Male', label: currentContent.male },
    { value: 'Female', label: currentContent.female },
    { value: 'Other', label: currentContent.other },
  ], [currentContent]);

  const STUDENT_TYPE_OPTIONS = useMemo(() => [
    { value: 'Current Student', label: currentContent.currentStudent },
    { value: 'Migrated Student', label: currentContent.migratedStudent },
  ], [currentContent]);

  const [formData, setFormData] = useState({
    admissionNo: '',
    studentId: '',
    password: '',
    name: '',
    rollNumber: '',
    section: '',
    class: '',
    parent: [], // now array of user_ids
    status: 'active',
    avatar: '',
    address: '',
    gender: '',
    dateOfBirth: '',
    studentType: 'Current Student',
    previousSchoolName: '',
    previousSchoolAddress: '',
    previousSchoolStartDate: '',
    previousSchoolEndDate: '',
    documents: [],
    newPassword: '', // For updating password in edit mode
  });

  const [errors, setErrors] = useState({});
  const [documentsToUpload, setDocumentsToUpload] = useState([]);
  const [avatarToUpload, setAvatarToUpload] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [classOptions, setClassOptions] = useState([]);

  useEffect(() => {
    if (data) {
      setFormData({
        ...data,
        class: data.class || '', // Store actual value
        gender: data.gender || '', // Store actual value
        studentType: data.studentType || 'Current Student', // Store actual value
        dateOfBirth: data.dateOfBirth || '',
        previousSchoolName: data.previousSchoolName || '',
        previousSchoolAddress: data.previousSchoolAddress || '',
        previousSchoolStartDate: data.previousSchoolStartDate || '',
        previousSchoolEndDate: data.previousSchoolEndDate || '',
        newPassword: '', // Clear newPassword on data load
        section: data.section || '',
        parent: data.parent || [], // ensure array
      });
      setAvatarPreview(data.avatar || '');
      setDocumentsToUpload([]); // Clear new documents on data load
    } else {
      // Reset form for adding new student
      setFormData({
        admissionNo: '',
        studentId: '',
        password: '',
        name: '',
        rollNumber: '',
        section: '',
        class: '',
        parent: [],
        status: 'active',
        avatar: '',
        address: '',
        gender: '',
        dateOfBirth: '',
        studentType: 'Current Student',
        previousSchoolName: '',
        previousSchoolAddress: '',
        previousSchoolStartDate: '',
        previousSchoolEndDate: '',
        documents: [],
        newPassword: '',
      });
      setAvatarPreview('');
      setDocumentsToUpload([]);
    }
    setErrors({});
  }, [data]);

  useEffect(() => {
    // Fetch class options from backend
    const fetchClassOptions = async () => {
      try {
        const response = await classAPI.getAllClasses();
        // Assuming response.data is an array of class objects with class_name property
        const options = (response.data || response).map(cls => ({
          label: cls.class_name || cls.name || cls.label || cls.value,
          value: cls.class_name || cls.name || cls.label || cls.value
        }));
        setClassOptions(options);
      } catch (error) {
        setClassOptions([]); // fallback to empty
      }
    };
    fetchClassOptions();
  }, []);

  const validateForm = async () => {
    const newErrors = {};
    const {
      admissionNo, studentId, password, name, rollNumber, class: studentClass,
      parent, address, gender, dateOfBirth, studentType, previousSchoolName,
      previousSchoolAddress, previousSchoolStartDate, previousSchoolEndDate, newPassword
    } = formData;

    if (!admissionNo.trim()) newErrors.admissionNo = currentContent.admissionNoRequired;
    // Password is required for new students, optional for existing edits
    if (!data && !password.trim()) newErrors.password = currentContent.passwordRequired;
    if (!data && password.trim().length < 6) newErrors.password = currentContent.passwordLengthError;
    if (editable && newPassword.trim() && newPassword.trim().length < 6) newErrors.newPassword = currentContent.newPasswordLengthError;
    if (!name.trim()) newErrors.name = currentContent.nameRequired;
    if (!studentClass) newErrors.class = currentContent.classRequired;
    if (!parent.length) newErrors.parent = currentContent.parentRequired;
    if (!address.trim()) newErrors.address = currentContent.addressRequired;
    if (!gender) newErrors.gender = currentContent.genderRequired;
    if (!dateOfBirth) newErrors.dateOfBirth = currentContent.dateOfBirthRequired;

    if (studentType === 'Migrated Student') {
      if (!previousSchoolName.trim()) newErrors.previousSchoolName = currentContent.previousSchoolNameRequired;
      if (!previousSchoolAddress.trim()) newErrors.previousSchoolAddress = currentContent.previousSchoolAddressRequired;
      if (!previousSchoolStartDate) newErrors.previousSchoolStartDate = currentContent.previousSchoolStartDateRequired;
      if (!previousSchoolEndDate) newErrors.previousSchoolEndDate = currentContent.previousSchoolEndDateRequired;
    }

    // Check for duplicates, excluding the current student if in edit mode
    if (existingStudents) {
      const studentsToCheck = data ? existingStudents.filter(s => s.id !== data.id) : existingStudents;

      if (studentsToCheck.some(s => s.admissionNo.toLowerCase() === admissionNo.toLowerCase())) {
        newErrors.admissionNo = currentContent.admissionNoExists;
      }
      if (studentsToCheck.some(s => s.studentId.toLowerCase() === studentId.toLowerCase())) {
        newErrors.studentId = currentContent.studentIdExists;
      }
      if (rollNumber.trim() && studentsToCheck.some(s => s.rollNumber.toLowerCase() === rollNumber.toLowerCase())) {
        newErrors.rollNumber = currentContent.rollNumberExists;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSelectChange = (name, selectedOption) => {
    if (name === 'parent') {
      setFormData(prev => ({ ...prev, parent: selectedOption ? [selectedOption.value] : [] }));
      setErrors(prev => ({ ...prev, [name]: '' }));
      return;
    }
    setFormData(prev => ({ ...prev, [name]: selectedOption ? selectedOption.value : '' }));
    setErrors(prev => ({ ...prev, [name]: '' }));
    if (name === 'studentType' && selectedOption?.value === 'Current Student') {
      setFormData(prev => ({
        ...prev,
        previousSchoolName: '',
        previousSchoolAddress: '',
        previousSchoolStartDate: '',
        previousSchoolEndDate: '',
        documents: [],
      }));
    }
  };

  const handleDocumentUpload = async (event) => {
    try {
      const files = Array.from(event.target.files);

      // Upload each file individually
      for (const file of files) {
        const uploadFile = new FormData();
        uploadFile.append("file", file);
        uploadFile.append("upload_preset", "sims_development");
        uploadFile.append("cloud_name", "duxyycuty");

        // Use appropriate endpoint based on file type
        const isImage = file.type.startsWith('image/');
        const endpoint = isImage
          ? 'https://api.cloudinary.com/v1_1/duxyycuty/image/upload'
          : 'https://api.cloudinary.com/v1_1/duxyycuty/raw/upload';

        const response = await axios.post(endpoint, uploadFile);
        const url = response.data.secure_url;

        // Add the file object with URL to documentsToUpload
        setDocumentsToUpload(prev => [...prev, { file, url }]);
      }
    } catch (error) {
      console.error("Error uploading documents:", error);
      alert(currentContent.errorUploadingDocuments + (error.response?.data?.message || error.message));
    }
  };

  const handleRemoveExistingDocument = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleRemoveNewUploadDocument = (indexToRemove) => {
    setDocumentsToUpload(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleAvatarUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setAvatarToUpload(file);
      setAvatarPreview(URL.createObjectURL(file));
    } else {
      setAvatarToUpload(null);
      setAvatarPreview(formData.avatar || ''); // Revert to existing avatar if available
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isValid = await validateForm();
    if (isValid) {
      let finalAvatarUrl = formData.avatar;
      if (avatarToUpload) {
        const url = await uploadFile(avatarToUpload);
        if (url) {
          finalAvatarUrl = url;
        }
      }

      const newlyUploadedDocumentUrls = [];
      for (const doc of documentsToUpload) {
        if (doc.url) {
          // If it's already uploaded (has URL), use it directly
          newlyUploadedDocumentUrls.push({ name: doc.file.name, url: doc.url });
        } else {
          // If it's not uploaded yet, upload it using the uploadFile function
          const url = await uploadFile(doc.file || doc);
          if (url) {
            newlyUploadedDocumentUrls.push({ name: (doc.file || doc).name, url: url });
          }
        }
      }

      // Merge existing documents with newly uploaded ones
      const combinedDocuments = [...(formData.documents || []), ...newlyUploadedDocumentUrls];

      // Determine the final password
      const finalPassword = editable && formData.newPassword.trim() ? formData.newPassword.trim() : (formData.password || '');

      onSave({
        ...formData,
        avatar: finalAvatarUrl,
        documents: combinedDocuments,
        password: finalPassword,
        // Ensure class, gender, studentType are stored as values, not objects
        class: formData.class,
        gender: formData.gender,
        studentType: formData.studentType,
        parent: formData.parent, // Ensure parent is saved as an array of user_ids
      });
      onClose();
    }
  };

  const getSelectValue = (options, value) => {
    return options.find(option => option.value === value) || null;
  };

  const dialogTitle = data
    ? (editable ? `${currentContent.editStudentDetails}` : `${currentContent.viewStudentDetails}`)
    : currentContent.addStudent;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <Dialog open={true} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle>{dialogTitle}</DialogTitle>
        <DialogContent dividers>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Avatar Upload/Display */}
              <div className="md:col-span-2 flex flex-col items-center justify-center p-4">
                {editable ? (
                  <div
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files[0];
                      if (file && file.type.startsWith('image/')) {
                        setAvatarToUpload(file);
                        setAvatarPreview(URL.createObjectURL(file));
                      }
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    className="flex items-center justify-center p-4 border-2 border-dashed border-gray-400 rounded-full cursor-pointer bg-gray-50 hover:bg-gray-100 text-center w-32 h-32 overflow-hidden"
                    onClick={() => document.getElementById('avatar-upload').click()}
                  >
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Avatar Preview" className="w-full h-full object-cover rounded-full" />
                    ) : (
                      <div className="flex flex-col items-center">
                        <Image className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="text-gray-600 text-sm">{currentContent.dragAndDrop}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  formData.avatar && (
                    <img src={formData.avatar} alt="Student Avatar" className="w-24 h-24 rounded-full object-cover mx-auto" />
                  )
                )}
                <input
                  id="avatar-upload"
                  name="avatar"
                  type="file"
                  className="hidden"
                  onChange={handleAvatarUpload}
                  accept="image/*"
                  disabled={!editable}
                />
              </div>

              {/* Form Fields */}
              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.admissionNo} {editable && <span className="text-red-500">*</span>}</label>
                <input type="text" name="admissionNo" value={formData.admissionNo} onChange={handleChange} readOnly={!editable}
                  className={`mt-1 block w-full border ${errors.admissionNo ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
                {errors.admissionNo && <p className="text-red-500 text-xs mt-1">{errors.admissionNo}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.studentId} {editable && <span className="text-red-500">*</span>}</label>
                <input type="text" name="studentId" value={formData.studentId} onChange={handleChange} readOnly={!editable}
                  className={`mt-1 block w-full border ${errors.studentId ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
                {errors.studentId && <p className="text-red-500 text-xs mt-1">{errors.studentId}</p>}
              </div>

              {/* Password Field - only for adding or editing (newPassword) */}
              {!data && ( // Only show 'password' field for new student
                <div>
                  <label className="block text-sm font-medium text-gray-700">{currentContent.password} {editable && <span className="text-red-500">*</span>}</label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} readOnly={!editable}
                      className={`mt-1 block w-full border ${errors.password ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 pr-10 ${!editable ? 'bg-gray-100' : ''}`} />
                    {editable && (
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5">
                        {showPassword ? currentContent.hide : currentContent.show}
                      </button>
                    )}
                  </div>
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                </div>
              )}
              {data && editable && ( // Only show 'newPassword' field in edit mode for existing student
                <div>
                  <label className="block text-sm font-medium text-gray-700">{currentContent.newPasswordOptional}</label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} name="newPassword" value={formData.newPassword} onChange={handleChange}
                      className={`mt-1 block w-full border ${errors.newPassword ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 pr-10`} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5">
                      {showPassword ? currentContent.hide : currentContent.show}
                    </button>
                  </div>
                  {errors.newPassword && <p className="text-red-500 text-xs mt-1">{errors.newPassword}</p>}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.fullName} {editable && <span className="text-red-500">*</span>}</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} readOnly={!editable}
                  className={`mt-1 block w-full border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.rollNumber}</label>
                <input type="text" name="rollNumber" value={formData.rollNumber} onChange={handleChange} readOnly={!editable}
                  className={`mt-1 block w-full border ${errors.rollNumber ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
                {errors.rollNumber && <p className="text-red-500 text-xs mt-1">{errors.rollNumber}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.section}</label>
                <input type="text" name="section" value={formData.section} onChange={handleChange} readOnly={!editable}
                  className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.class} {editable && <span className="text-red-500">*</span>}</label>
                <Select options={classOptions} value={getSelectValue(classOptions, formData.class)} onChange={(selected) => handleSelectChange('class', selected)} placeholder={currentContent.class}
                  className={`mt-1 basic-single ${errors.class ? 'border-red-500' : ''}`} classNamePrefix="select" isDisabled={!editable} />
                {errors.class && <p className="text-red-500 text-xs mt-1">{errors.class}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.parent} {editable && <span className="text-red-500">*</span>}</label>
                <Select
                  options={parentOptions}
                  value={parentOptions.find(option => formData.parent && formData.parent[0] && String(option.value) === String(formData.parent[0])) || null}
                  onChange={selected => handleSelectChange('parent', selected)}
                  isDisabled={!editable}
                  placeholder={currentContent.selectParent}
                  className={`mt-1 basic-single ${errors.parent ? 'border-red-500' : ''}`}
                  classNamePrefix="select"
                  isClearable
                />
                {errors.parent && <p className="text-red-500 text-xs mt-1">{errors.parent}</p>}
                {formData.parent && formData.parent[0] && (
                  <div className="text-xs text-gray-500 mt-1">{currentContent.selectedParentId}{formData.parent[0]}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.address} {editable && <span className="text-red-500">*</span>}</label>
                <input type="text" name="address" value={formData.address} onChange={handleChange} readOnly={!editable}
                  className={`mt-1 block w-full border ${errors.address ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.gender} {editable && <span className="text-red-500">*</span>}</label>
                <Select options={GENDER_OPTIONS} value={getSelectValue(GENDER_OPTIONS, formData.gender)} onChange={(selected) => handleSelectChange('gender', selected)} placeholder={currentContent.selectGender}
                  className={`mt-1 basic-single ${errors.gender ? 'border-red-500' : ''}`} classNamePrefix="select" isDisabled={!editable} />
                {errors.gender && <p className="text-red-500 text-xs mt-1">{errors.gender}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.dateOfBirth} {editable && <span className="text-red-500">*</span>}</label>
                <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} readOnly={!editable}
                  className={`mt-1 block w-full border ${errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
                {errors.dateOfBirth && <p className="text-red-500 text-xs mt-1">{errors.dateOfBirth}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">{currentContent.studentType}</label>
                <Select options={STUDENT_TYPE_OPTIONS} value={getSelectValue(STUDENT_TYPE_OPTIONS, formData.studentType)} onChange={(selected) => handleSelectChange('studentType', selected)} placeholder={currentContent.studentType}
                  className="mt-1 basic-single" classNamePrefix="select" isDisabled={!editable} />
              </div>

              {formData.studentType === 'Migrated Student' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">{currentContent.previousSchoolName} {editable && <span className="text-red-500">*</span>}</label>
                    <input type="text" name="previousSchoolName" value={formData.previousSchoolName} onChange={handleChange} readOnly={!editable}
                      className={`mt-1 block w-full border ${errors.previousSchoolName ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
                    {errors.previousSchoolName && <p className="text-red-500 text-xs mt-1">{errors.previousSchoolName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">{currentContent.previousSchoolAddress} {editable && <span className="text-red-500">*</span>}</label>
                    <input type="text" name="previousSchoolAddress" value={formData.previousSchoolAddress} onChange={handleChange} readOnly={!editable}
                      className={`mt-1 block w-full border ${errors.previousSchoolAddress ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
                    {errors.previousSchoolAddress && <p className="text-red-500 text-xs mt-1">{errors.previousSchoolAddress}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">{currentContent.previousSchoolStartDate} {editable && <span className="text-red-500">*</span>}</label>
                    <input type="date" name="previousSchoolStartDate" value={formData.previousSchoolStartDate} onChange={handleChange} readOnly={!editable}
                      className={`mt-1 block w-full border ${errors.previousSchoolStartDate ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
                    {errors.previousSchoolStartDate && <p className="text-red-500 text-xs mt-1">{errors.previousSchoolStartDate}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">{currentContent.previousSchoolEndDate} {editable && <span className="text-red-500">*</span>}</label>
                    <input type="date" name="previousSchoolEndDate" value={formData.previousSchoolEndDate} onChange={handleChange} readOnly={!editable}
                      className={`mt-1 block w-full border ${errors.previousSchoolEndDate ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm p-2 ${!editable ? 'bg-gray-100' : ''}`} />
                    {errors.previousSchoolEndDate && <p className="text-red-500 text-xs mt-1">{errors.previousSchoolEndDate}</p>}
                  </div>

                  {/* Documents Section */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">{currentContent.documents}</label>
                    <ul className="mb-4">
                      {formData.documents.map((doc, index) => (
                        <li key={`existing-${index}`} className="flex justify-between items-center bg-gray-100 p-2 rounded mb-1">
                          <a href={doc.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 hover:underline">
                            <FileText size={14} /> {doc.name}
                          </a>
                          {editable && (
                            <button type="button" onClick={() => handleRemoveExistingDocument(index)} className="text-red-500 hover:text-red-700">
                              <X size={16} />
                            </button>
                          )}
                          {!editable && <Download size={16} className="text-gray-500" />}
                        </li>
                      ))}
                      {documentsToUpload.map((file, index) => (
                        <li key={`new-${index}`} className="flex justify-between items-center bg-gray-100 p-2 rounded mb-1">
                          <span className="flex items-center gap-1">
                            <Paperclip size={14} /> {file.name}
                          </span>
                          {editable && (
                            <button type="button" onClick={() => handleRemoveNewUploadDocument(index)} className="text-red-500 hover:text-red-700">
                              <X size={16} />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>

                    {editable && (
                      <div
                        className="flex items-center justify-center p-4 border-2 border-dashed border-gray-400 rounded cursor-pointer bg-gray-50 hover:bg-gray-100 text-center"
                        onClick={() => document.getElementById('document-upload').click()}
                      >
                        <Plus size={20} className="text-gray-500 mr-2" />
                        <p className="text-gray-600 text-sm">{currentContent.dragAndDropDocuments}</p>
                      </div>
                    )}
                    <input
                      id="document-upload"
                      type="file"
                      multiple
                      className="hidden"
                      onChange={handleDocumentUpload}
                      disabled={!editable}
                    />
                  </div>
                </>
              )}
            </div>
          </form>
        </DialogContent>
        <DialogActions>
          <button
            type="button"
            onClick={() => { onClose(); setErrors({}); }}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
          >
            {editable ? currentContent.cancel : currentContent.close}
          </button>
          {editable && (
            <button
              type="submit"
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              {currentContent.save}
            </button>
          )}
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default ViewEditStudent;