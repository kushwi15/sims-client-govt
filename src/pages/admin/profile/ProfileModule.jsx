// src/pages/admin/profile/ProfileModule.jsx
import React, { useState } from 'react';
import axios from 'axios';
import {
  User, Mail, Phone, Lock, Calendar, MapPin,
  Edit2, Save, Camera, XCircle, Eye, EyeOff, CheckCircle // Added CheckCircle for active status
} from 'lucide-react';
import { useProfile } from './ProfileContext'; // Adjust the import path as necessary
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the useLanguage hook

const ProfileModule = () => {
  const { profileData, setProfileData } = useProfile();
  const { isEnglish } = useLanguage();

  const content = {
    en: {
      profileSettings: 'Profile Settings',
      personalInformation: 'Personal Information',
      fullName: 'Full Name',
      emailAddress: 'Email Address',
      phoneNumber: 'Phone Number',
      assignedRole: 'Assigned Role',
      subscriptionActive: 'Subscription Active',
      expires: 'Expires',
      subscriptionInactive: 'Subscription Inactive',
      expiredOn: 'Expired on',
      saveChanges: 'Save Changes',
      editProfile: 'Edit Profile',
      passwordManagement: 'Password Management',
      changePassword: 'Change Password',
      currentPassword: 'Current Password',
      newPassword: 'New Password',
      confirmNewPassword: 'Confirm New Password',
      cancel: 'Cancel',
      updatePassword: 'Update Password',
      allFieldsRequired: 'All password fields are required.',
      passwordsMismatch: 'New password and confirmation do not match.',
      passwordLength: 'New password must be at least 8 characters long.',
      passwordChangedSuccess: 'Password changed successfully!',
      unexpectedError: 'An unexpected error occurred.',
      na: 'N/A',
    },
    te: {
      profileSettings: 'ప్రొఫైల్ సెట్టింగ్‌లు',
      personalInformation: 'వ్యక్తిగత సమాచారం',
      fullName: 'పూర్తి పేరు',
      emailAddress: 'ఈమెయిల్ చిరునామా',
      phoneNumber: 'ఫోన్ నంబర్',
      assignedRole: 'కేటాయించిన పాత్ర',
      subscriptionActive: 'సబ్‌స్క్రిప్షన్ యాక్టివ్',
      expires: 'గడువు',
      subscriptionInactive: 'సబ్‌స్క్రిప్షన్ ఇన్‌యాక్టివ్',
      expiredOn: 'గడువు ముగిసింది',
      saveChanges: 'మార్పులను సేవ్ చేయండి',
      editProfile: 'ప్రొఫైల్‌ను సవరించండి',
      passwordManagement: 'పాస్‌వర్డ్ నిర్వహణ',
      changePassword: 'పాస్‌వర్డ్‌ను మార్చండి',
      currentPassword: 'ప్రస్తుత పాస్‌వర్డ్',
      newPassword: 'కొత్త పాస్‌వర్డ్',
      confirmNewPassword: 'కొత్త పాస్‌వర్డ్‌ను నిర్ధారించండి',
      cancel: 'రద్దు చేయండి',
      updatePassword: 'పాస్‌వర్డ్‌ను నవీకరించండి',
      allFieldsRequired: 'అన్ని పాస్‌వర్డ్ ఫీల్డ్‌లు అవసరం.',
      passwordsMismatch: 'కొత్త పాస్‌వర్డ్ మరియు నిర్ధారణ సరిపోలడం లేదు.',
      passwordLength: 'కొత్త పాస్‌వర్డ్ కనీసం 8 అక్షరాలు ఉండాలి.',
      passwordChangedSuccess: 'పాస్‌వర్డ్ విజయవంతంగా మార్చబడింది!',
      unexpectedError: 'ఒక ఊహించని లోపం సంభవించింది.',
      na: 'వర్తించదు',
    },
  };

  const t = (key, ...args) => {
    const translation = content[isEnglish ? 'en' : 'te'][key];
    if (typeof translation === 'function') {
      return translation(...args);
    }
    return translation;
  };

  const [isEditing, setIsEditing] = useState(false);
  const [localImage, setLocalImage] = useState(profileData.profileImage);

  // State for password change functionality
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // State for toggling password visibility
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Utility function to format date
  const formatDate = (dateString) => {
    if (!dateString) return t('na');
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Handler for general profile input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  // Handler for saving general profile changes
  const handleSave = () => {
    setIsEditing(false);
    // Ensure profileData.profileImage is updated with localImage
    setProfileData(prev => ({ ...prev, profileImage: localImage }));
    console.log('Saved profile:', profileData);
    // In a real app, you'd send this data to your backend API
  };

  // Handlers for profile image
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLocalImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleImageRemove = () => setLocalImage('/avatar.png'); // Assuming a default avatar path

  // Handler for password change submission
  const handleChangePassword = async (e) => {
    e.preventDefault(); // Prevent default form submission

    setPasswordError(''); // Clear previous errors
    setPasswordSuccess(''); // Clear previous success messages

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setPasswordError(t('allFieldsRequired'));
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError(t('passwordsMismatch'));
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(t('passwordLength'));
      return;
    }

    // Add more complexity checks if needed (e.g., regex for special characters, numbers)

    console.log('Attempting to change password...');
    console.log('Current Password:', currentPassword);
    console.log('New Password:', newPassword);

    // --- In a real application, you would make an API call here ---
    try {
      setPasswordSuccess(t('passwordChangedSuccess'));
      // Reset password fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setShowPasswordChange(false); // Optionally hide the form after success
    } catch (error) {
      setPasswordError(error.message || t('unexpectedError'));
    }
  };

  // Handler for canceling password change
  const handleCancelPasswordChange = () => {
    setShowPasswordChange(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPasswordError('');
    setPasswordSuccess('');
  };

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200">
        <h1 className="text-3xl font-extrabold text-gray-900">{t('profileSettings')}</h1>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white border rounded-xl p-8 text-center shadow-sm">
            <div className="relative mx-auto w-36 h-36 mb-6">
              <img
                src={localImage || '/avatar.png'} // Fallback to default avatar
                alt="Profile"
                className="w-full h-full rounded-full object-cover border-4 border-blue-200"
              />
              {isEditing && (
                <>
                  <label htmlFor="profile-image-upload" className="absolute bottom-0 right-0 bg-blue-700 text-white p-2 rounded-full cursor-pointer hover:bg-blue-800 transition">
                    {localImage === '/avatar.png' || !localImage ? <Camera size={18} /> : <Edit2 size={18} />}
                    <input
                      id="profile-image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                  {localImage && localImage !== '/avatar.png' && (
                    <button onClick={handleImageRemove} className="absolute bottom-0 left-0 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition">
                      <XCircle size={18} />
                    </button>
                  )}
                </>
              )}
            </div>
            <h2 className="text-2xl font-bold text-gray-900">{profileData.name}</h2>
            {/* Ensure profileData.role exists for this to work */}
            <p className="text-blue-700 bg-blue-100 px-4 py-1.5 rounded-full text-sm font-semibold inline-block mt-2">
              {profileData.role || t('na')}
            </p>
          </div>
        </div>

        {/* Form Area */}
        <div className="lg:col-span-2">
          {/* Personal Information Section */}
          <div className="bg-white border rounded-xl p-8 shadow-sm mb-8">
            <h3 className="text-xl font-semibold mb-6 border-b pb-3">{t('personalInformation')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">{t('fullName')}</label>
                {isEditing ? (
                  <input type="text" id="name" name="name" value={profileData.name} onChange={handleInputChange} className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                ) : (
                  <p className="bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-lg text-gray-800">{profileData.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">{t('emailAddress')}</label>
                {isEditing ? (
                  <input type="email" id="email" name="email" value={profileData.email} onChange={handleInputChange} className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                ) : (
                  <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-lg text-gray-800">
                    <Mail size={18} className="text-gray-500" /> <span>{profileData.email}</span>
                  </div>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">{t('phoneNumber')}</label>
                {isEditing ? (
                  <input type="tel" id="phone" name="phone" value={profileData.phone || ''} onChange={handleInputChange} className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                ) : (
                  <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-lg text-gray-800">
                    <Phone size={18} className="text-gray-500" /> <span>{profileData.phone || t('na')}</span>
                  </div>
                )}
              </div>

              {/* Role (Non-editable) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('assignedRole')}</label>
                <p className="bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-lg flex items-center gap-2 text-gray-800">
                  <Lock size={18} className="text-gray-500" /> {profileData.role || t('na')}
                </p>
              </div>

              {/* Subscription Status and Expiry Date */}
              <div className="md:col-span-2"> {/* Make it span full width if needed */}
                {profileData.subscriptionActive ? (
                  <div className="mt-4 flex items-center text-green-700 bg-green-50 px-4 py-2 rounded-lg border border-green-200">
                    <CheckCircle size={18} className="mr-2" />
                    <span className="font-medium">{t('subscriptionActive')}</span>
                    {profileData.subscriptionExpiryDate && (
                      <span className="ml-3 text-sm text-green-600">
                        ({t('expires')}: {formatDate(profileData.subscriptionExpiryDate)})
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 flex items-center text-red-700 bg-red-50 px-4 py-2 rounded-lg border border-red-200">
                    <XCircle size={18} className="mr-2" />
                    <span className="font-medium">{t('subscriptionInactive')}</span>
                    {profileData.subscriptionExpiryDate && (
                      <span className="ml-3 text-sm text-red-600">
                        ({t('expiredOn')}: {formatDate(profileData.subscriptionExpiryDate)})
                      </span>
                    )}
                  </div>
                )}
              </div>

            </div>

            {/* Edit/Save Profile Buttons */}
            <div className="mt-8 flex justify-end">
              {isEditing ? (
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold hover:bg-blue-800 transition shadow-md hover:shadow-lg transform hover:scale-105"
                >
                  <Save size={18} /> {t('saveChanges')}
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gray-100 text-gray-800 font-semibold hover:bg-gray-200 transition shadow-md hover:shadow-lg transform hover:scale-105"
                >
                  <Edit2 size={18} /> {t('editProfile')}
                </button>
              )}
            </div>
          </div>

          {/* Password Management Section */}
          <div className="bg-white border rounded-xl p-8 shadow-sm">
            <h3 className="text-xl font-semibold mb-6 border-b pb-3 flex items-center gap-2">
              <Lock size={20} className="text-purple-600" /> {t('passwordManagement')}
            </h3>

            {!showPasswordChange ? (
              <button
                onClick={() => setShowPasswordChange(true)}
                className="px-5 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
              >
                {t('changePassword')}
              </button>
            ) : (
              <form onSubmit={handleChangePassword}>
                <div className="grid grid-cols-1 gap-7">
                  {/* Current Password */}
                  <div>
                    <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-2">{t('currentPassword')}</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        id="currentPassword"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:ring-purple-500 focus:border-purple-500 pr-10"
                        autoComplete="current-password"
                        required
                      />
                      <span
                        onClick={() => setShowCurrentPassword(prev => !prev)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500 hover:text-gray-700"
                      >
                        {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </span>
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">{t('newPassword')}</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        id="newPassword"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:ring-purple-500 focus:border-purple-500 pr-10"
                        autoComplete="new-password"
                        required
                        minLength="8"
                      />
                      <span
                        onClick={() => setShowNewPassword(prev => !prev)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500 hover:text-gray-700"
                      >
                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </span>
                    </div>
                  </div>

                  {/* Confirm New Password */}
                  <div>
                    <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-gray-700 mb-2">{t('confirmNewPassword')}</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        id="confirmNewPassword"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:ring-purple-500 focus:border-purple-500 pr-10"
                        autoComplete="new-password"
                        required
                        minLength="8"
                      />
                      <span
                        onClick={() => setShowConfirmPassword(prev => !prev)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500 hover:text-gray-700"
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </span>
                    </div>
                  </div>
                </div>

                {passwordError && (
                  <p className="text-red-600 text-sm mt-4">{passwordError}</p>
                )}
                {passwordSuccess && (
                  <p className="text-green-600 text-sm mt-4">{passwordSuccess}</p>
                )}

                <div className="mt-8 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCancelPasswordChange}
                    className="px-5 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 transition focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-5 py-2 rounded-lg bg-purple-700 text-white hover:bg-purple-800 transition focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
                  >
                    <Save size={18} /> {t('updatePassword')}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModule;