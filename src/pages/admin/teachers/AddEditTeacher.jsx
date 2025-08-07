// AddEditTeacher.jsx
import React, { useState, useEffect, useMemo } from 'react';
import Select from 'react-select';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext';
import { Mail, Phone, MapPin, Briefcase, User, X } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const content = {
  en: {
    teacherDetails: 'Teacher Details',
    empIdLabel: 'EMP ID',
    close: 'Close',
    editTeacherDetails: 'Edit Teacher Details',
    addNewTeacher: 'Add New Teacher',
    teacherEmpId: 'Teacher EMP ID *',
    passwordOptional: 'New Password (optional)',
    passwordRequired: 'Password *',
    passwordLengthError: 'Password must be at least 6 characters',
    name: 'Name',
    nameRequired: 'Name is required',
    email: 'Email',
    emailRequired: 'Email is required',
    gmailOnly: 'Only Gmail addresses are allowed',
    phone: 'Phone',
    phoneRequired: 'Phone number is required',
    phoneLengthError: 'Phone number must be exactly 10 digits',
    address: 'Address',
    classTeacher: 'Class Teacher',
    loadingClasses: 'Loading classes...',
    selectClassTeacher: 'Select class teacher...',
    uploadImage: 'Upload Image',
    imageRequired: 'Image is required',
    dragAndDrop: 'Drag & drop or click to upload',
    cancel: 'Cancel',
    save: 'Save',
    add: 'Add',
    invalidClass: 'Invalid Class',
    ok: 'OK',
    formErrors: 'Please correct the errors in the form.',
    noTokenError: 'No token found. Please log in.',
    teacherUpdated: 'Teacher updated successfully!',
    teacherAdded: 'Teacher added successfully!',
    failedToUpdate: 'Failed to update teacher.',
    failedToAdd: 'Failed to add teacher.',
    failedToUploadImage: 'Failed to upload image',
    duplicateEmpId: 'Duplicate EMP ID found',
    duplicateGmail: 'Duplicate Gmail ID found',
    duplicatePhone: 'Duplicate phone number found',
    profile: 'Profile',
  },
  te: {
    teacherDetails: 'ఉపాధ్యాయుల వివరాలు',
    empIdLabel: 'ఉద్యోగి ఐడి',
    close: 'మూసివేయి',
    editTeacherDetails: 'ఉపాధ్యాయుని వివరాలను సవరించండి',
    addNewTeacher: 'కొత్త ఉపాధ్యాయుని చేర్చండి',
    teacherEmpId: 'ఉపాధ్యాయుని ఉద్యోగి ఐడి *',
    passwordOptional: 'కొత్త పాస్‌వర్డ్ (ఐచ్ఛికం)',
    passwordRequired: 'పాస్‌వర్డ్ *',
    passwordLengthError: 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి',
    name: 'పేరు',
    nameRequired: 'పేరు తప్పనిసరి',
    email: 'ఈమెయిల్',
    emailRequired: 'ఈమెయిల్ తప్పనిసరి',
    gmailOnly: 'Gmail చిరునామాలు మాత్రమే అనుమతించబడతాయి',
    phone: 'ఫోన్',
    phoneRequired: 'ఫోన్ నంబర్ తప్పనిసరి',
    phoneLengthError: 'ఫోన్ నంబర్ సరిగ్గా 10 అంకెలు ఉండాలి',
    address: 'చిరునామా',
    classTeacher: 'తరగతి టీచర్',
    loadingClasses: 'తరగతులను లోడ్ చేస్తోంది...',
    selectClassTeacher: 'తరగతి టీచర్‌ను ఎంచుకోండి...',
    uploadImage: 'చిత్రాన్ని అప్‌లోడ్ చేయండి',
    imageRequired: 'చిత్రం తప్పనిసరి',
    dragAndDrop: 'లాగి వదలండి లేదా అప్‌లోడ్ చేయడానికి క్లిక్ చేయండి',
    cancel: 'రద్దు చేయండి',
    save: 'సేవ్ చేయండి',
    add: 'చేర్చండి',
    invalidClass: 'చెల్లని తరగతి',
    ok: 'సరే',
    formErrors: 'దయచేసి ఫారమ్‌లోని లోపాలను సరిదిద్దండి.',
    noTokenError: 'టోకెన్ దొరకలేదు. దయచేసి లాగిన్ చేయండి.',
    teacherUpdated: 'ఉపాధ్యాయుడు విజయవంతంగా నవీకరించబడ్డారు!',
    teacherAdded: 'ఉపాధ్యాయుడు విజయవంతంగా చేర్చబడ్డారు!',
    failedToUpdate: 'ఉపాధ్యాయుని నవీకరించడంలో విఫలమైంది.',
    failedToAdd: 'ఉపాధ్యాయుని చేర్చడంలో విఫలమైంది.',
    failedToUploadImage: 'చిత్రాన్ని అప్‌లోడ్ చేయడంలో విఫలమైంది',
    duplicateEmpId: 'నకిలీ ఉద్యోగి ఐడి దొరికింది',
    duplicateGmail: 'నకిలీ Gmail ఐడి దొరికింది',
    duplicatePhone: 'నకిలీ ఫోన్ నంబర్ దొరికింది',
    profile: 'ప్రొఫైల్',
  },
};

const formatClassOption = (cls, currentContent) => {
  if (!cls || !cls.class_name) {
    return { label: currentContent.invalidClass, value: '' };
  }

  let label = cls.class_name;
  let value = cls.class_name;

  if (cls.section) {
    label += `-${cls.section}`;
    value += `-${cls.section}`;
  }

  return { label: label, value: value };
};

const MessageBox = ({ message, type, onClose, currentContent }) => {
  const borderColor = type === 'success' ? 'border-green-200' : 'border-red-200';
  const textColor = type === 'success' ? 'text-green-800' : 'text-red-800';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-lg shadow-lg text-center p-6 border ${borderColor}`}>
        <p className={`text-lg font-semibold mb-4 ${textColor}`}>{message}</p>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
        >
          {currentContent.ok}
        </button>
      </div>
    </div>
  );
};

function AddEditTeacher({ onClose, onSave, existingTeachers, teacherData, isEditMode, isViewMode }) {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);
  const isAddMode = !isEditMode && !isViewMode;

  const [formData, setFormData] = useState({
    user_id: teacherData?.user_id || '',
    password: '',
    full_name: teacherData?.full_name || '',
    email: teacherData?.email || '',
    phone: teacherData?.phone || '',
    class_teacher: null,
    address: teacherData?.address || '',
    profile_image: teacherData?.profile_image || null,
    imageFile: null,
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const { user } = useAuth();
  const [messageBox, setMessageBox] = useState(null);
  const [allClasses, setAllClasses] = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(true);

  useEffect(() => {
    const fetchAllClasses = async () => {
      try {
        setLoadingClasses(true);
        const token = JSON.parse(localStorage.getItem('authToken'));
        const response = await axios.get(`${API_BASE_URL}/api/classes/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAllClasses(response.data);
      } catch (error) {
        console.error('Error fetching all classes for dropdown:', error);
      } finally {
        setLoadingClasses(false);
      }
    };
    fetchAllClasses();
  }, []);

  const classOptions = useMemo(() => allClasses.map(cls => formatClassOption(cls, currentContent)), [allClasses, currentContent]);

  useEffect(() => {
    if (teacherData && classOptions.length > 0) {
      setFormData({
        user_id: teacherData.user_id,
        password: '',
        full_name: teacherData.full_name,
        email: teacherData.email,
        phone: teacherData.phone,
        address: teacherData.address,
        profile_image: teacherData.profile_image,
        imageFile: null,
        class_teacher: teacherData.class_teacher
          ? classOptions.find(opt => opt.value === teacherData.class_teacher) ||
          { label: teacherData.class_teacher, value: teacherData.class_teacher }
          : null,
      });
    }
  }, [teacherData, classOptions]);

  const validateForm = () => {
    const newErrors = {};
    const { user_id, full_name, email, phone, password, profile_image } = formData;
    const trimmedUserId = user_id.trim();
    const trimmedName = full_name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    if (!trimmedUserId) newErrors.user_id = `${currentContent.empIdLabel} is required`;
    if (!trimmedName) newErrors.full_name = currentContent.nameRequired;

    if (isAddMode && !password) newErrors.password = currentContent.passwordRequired;
    if (password && password.length < 6) newErrors.password = currentContent.passwordLengthError;

    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!trimmedEmail) newErrors.email = currentContent.emailRequired;
    else if (!gmailRegex.test(trimmedEmail)) {
      newErrors.email = currentContent.gmailOnly;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!trimmedPhone) newErrors.phone = currentContent.phoneRequired;
    else if (!phoneRegex.test(trimmedPhone)) {
      newErrors.phone = currentContent.phoneLengthError;
    }

    if (isAddMode && !profile_image) newErrors.profile_image = currentContent.imageRequired;

    const validExistingTeachers = Array.isArray(existingTeachers) ? existingTeachers.filter(t => t) : [];
    const otherTeachers = isEditMode ? validExistingTeachers.filter(t => t._id !== teacherData._id) : validExistingTeachers;

    if (otherTeachers.some(t => (t.user_id?.toLowerCase() || '') === trimmedUserId.toLowerCase())) {
      newErrors.user_id = currentContent.duplicateEmpId;
    }

    if (otherTeachers.some(t => (t.email?.toLowerCase() || '') === trimmedEmail)) {
      newErrors.email = currentContent.duplicateGmail;
    }

    if (otherTeachers.some(t => (t.phone || '') === trimmedPhone)) {
      newErrors.phone = currentContent.duplicatePhone;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleClassTeacherChange = (selected) => {
    setFormData((prev) => ({ ...prev, class_teacher: selected }));
    setErrors((prev) => ({ ...prev, class_teacher: '' }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFormData((prev) => ({ ...prev, profile_image: URL.createObjectURL(file), imageFile: file }));

    const uploadFile = new FormData();
    uploadFile.append("file", file);
    uploadFile.append("upload_preset", "sims_development");
    uploadFile.append("cloud_name", "duxyycuty");

    try {
      const response = await axios.post('https://api.cloudinary.com/v1_1/duxyycuty/image/upload', uploadFile);
      setFormData((prev) => ({ ...prev, profile_image: response.data.url, imageFile: null }));
      setErrors((prev) => ({ ...prev, profile_image: '' }));
    } catch (error) {
      console.error('Error uploading image:', error);
      setErrors((prev) => ({ ...prev, profile_image: currentContent.failedToUploadImage }));
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      setMessageBox({ message: currentContent.formErrors, type: "error" });
      return;
    }

    const { user_id, full_name, email, password, phone, address, class_teacher, profile_image, imageFile } = formData;

    try {
      const token = JSON.parse(localStorage.getItem('authToken'));
      if (!token) {
        setMessageBox({ message: currentContent.noTokenError, type: 'error' });
        return;
      }

      const dataToSend = {
        user_id: user_id.trim(),
        full_name: full_name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        address: address?.trim() || '',
        class_teacher: class_teacher?.value || '',
        profile_image: profile_image,
        admin_id: user?.profile?._id || user?.profile?.userId || user?.profile?.user_id || '',
      };

      if (password) {
        dataToSend.password = password.trim();
      }

      if (isEditMode) {
        if (imageFile) {
          const formDataToSend = new FormData();
          Object.entries(dataToSend).forEach(([key, value]) => {
            formDataToSend.append(key, value);
          });
          formDataToSend.append('image', imageFile);

          await axios.put(`${API_BASE_URL}/api/teachers/${teacherData._id}`, formDataToSend, {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data',
            },
          });
        } else {
          await axios.put(`${API_BASE_URL}/api/teachers/${teacherData._id}`, dataToSend, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });
        }

        setMessageBox({ message: currentContent.teacherUpdated, type: 'success' });
        onSave({ ...dataToSend, _id: teacherData._id, profile_image: imageFile ? URL.createObjectURL(imageFile) : profile_image }, 'edit');
      } else {
        await axios.post(`${API_BASE_URL}/api/teachers/`, dataToSend, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        setMessageBox({ message: currentContent.teacherAdded, type: 'success' });
        onSave(dataToSend, 'add');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || (isEditMode ? currentContent.failedToUpdate : currentContent.failedToAdd);
      setMessageBox({ message: errorMessage, type: 'error' });
    }
  };

  const handleMessageBoxClose = () => {
    setMessageBox(null);
    if (messageBox?.type === 'success') {
      onClose();
    }
  };

  if (isViewMode) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-6 w-[90%] md:w-[450px] shadow-lg max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center pb-2 border-b border-gray-200 mb-4">
            <h2 className="text-2xl font-semibold text-gray-800">{currentContent.teacherDetails}</h2>
            <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className='flex flex-col items-center mb-6'>
            {formData.profile_image ? (
              <img src={formData.profile_image} alt='Teacher Profile' className='w-32 h-32 rounded-full object-cover border-4 border-blue-500 shadow-md' />
            ) : (
              <div className='w-32 h-32 rounded-full flex items-center justify-center bg-gray-200 text-gray-500 border-4 border-gray-300 shadow-md'>
                <User size={60} />
              </div>
            )}
            <h3 className='text-3xl font-bold mt-4 text-gray-800'>{formData.full_name}</h3>
            <p className='text-md text-gray-500 mt-1'>{currentContent.empIdLabel}: {formData.user_id}</p>
          </div>
          <div className='space-y-4 text-sm'>
            <div className='flex items-center text-gray-700'>
              <Mail size={16} className='mr-3 text-blue-500' />
              <span>{formData.email}</span>
            </div>
            <div className='flex items-center text-gray-700'>
              <Phone size={16} className='mr-3 text-blue-500' />
              <span>{formData.phone}</span>
            </div>
            <div className='flex items-center text-gray-700'>
              <Briefcase size={16} className='mr-3 text-blue-500' />
              <span>{currentContent.classTeacher}: {formData.class_teacher?.label || 'N/A'}</span>
            </div>
            <div className='flex items-start text-gray-700'>
              <MapPin size={16} className='mr-3 mt-1 text-blue-500 shrink-0' />
              <p>{formData.address}</p>
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 transition-colors">{currentContent.close}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-[90%] md:w-[450px] max-h-[90vh] overflow-y-auto shadow-xl">
        <h2 className="text-xl font-semibold mb-4">{isEditMode ? currentContent.editTeacherDetails : currentContent.addNewTeacher}</h2>
        <div className="flex flex-col gap-3">

          <div>
            <input
              name="user_id"
              value={formData.user_id}
              onChange={handleChange}
              placeholder={currentContent.teacherEmpId}
              className={`p-2 border rounded w-full ${errors.user_id ? 'border-red-500' : 'border-gray-300'}`}
              disabled={isEditMode}
            />
            {errors.user_id && <p className="text-red-500 text-sm mt-1">{errors.user_id}</p>}
          </div>

          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={isEditMode ? currentContent.passwordOptional : currentContent.passwordRequired}
              className={`p-2 pr-10 border rounded w-full ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-600 text-lg"
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
          </div>

          <div>
            <input
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder={`${currentContent.name} *`}
              className={`p-2 border rounded w-full ${errors.full_name ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.full_name && <p className="text-red-500 text-sm mt-1">{errors.full_name}</p>}
          </div>
          <div>
            <input
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={`${currentContent.email} *`}
              className={`p-2 border rounded w-full ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>
          <div>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder={`${currentContent.phone} *`}
              className={`p-2 border rounded w-full ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
          </div>
          <div>
            <input
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder={`${currentContent.address} *`}
              className={`p-2 border rounded w-full ${errors.address ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{currentContent.classTeacher}</label>
            <Select
              options={classOptions}
              value={formData.class_teacher}
              onChange={handleClassTeacherChange}
              placeholder={loadingClasses ? currentContent.loadingClasses : currentContent.selectClassTeacher}
              isClearable
              isDisabled={loadingClasses}
            />
            {errors.class_teacher && <p className="text-red-500 text-sm mt-1">{errors.class_teacher}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{currentContent.uploadImage} {isEditMode ? '' : '*'}</label>
            <div
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                if (file && file.type.startsWith('image/')) {
                  handleImageChange({ target: { files: [file] } });
                }
              }}
              onDragOver={(e) => e.preventDefault()}
              className={`flex items-center justify-center p-4 border-2 border-dashed rounded cursor-pointer text-center ${errors.profile_image ? 'border-red-500 bg-red-50' : 'border-gray-400 bg-gray-50 hover:bg-gray-100'}`}
              onClick={() => document.getElementById('fileInput').click()}
            >
              {formData.profile_image ? (
                <img src={formData.profile_image} alt="Preview" className="w-24 h-24 rounded-full object-cover" />
              ) : (
                <p className="text-gray-600 text-sm">{currentContent.dragAndDrop}</p>
              )}
            </div>
            {errors.profile_image && <p className="text-red-500 text-sm mt-1">{errors.profile_image}</p>}
            <input id="fileInput" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
          </div>

        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">{currentContent.cancel}</button>
          <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded">{isEditMode ? currentContent.save : currentContent.add}</button>
        </div>
      </div>

      {messageBox && (
        <MessageBox
          message={messageBox.message}
          type={messageBox.type}
          onClose={handleMessageBoxClose}
          currentContent={currentContent}
        />
      )}
    </div>
  );
}

export default AddEditTeacher;