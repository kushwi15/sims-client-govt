import React, { useState } from 'react';
import { User, Mail, Phone, Lock, Camera, XCircle, Edit2, Save, Tag } from 'lucide-react'; // Added Tag icon
import { useProfile } from './ProfileContext'; // Adjust the import path as necessary
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the useLanguage hook

const ProfileModule = () => {
  const { profileData, setProfileData } = useProfile();
  const { isEnglish } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [localImage, setLocalImage] = useState(profileData.profileImage);

  // Translation content object
  const content = {
    en: {
      profileSettings: 'Profile Settings',
      saveChanges: 'Save Changes',
      editProfile: 'Edit Profile',
      personalInformation: 'Personal Information',
      fullName: 'Full Name',
      parentId: 'Parent ID',
      emailAddress: 'Email Address',
      phoneNumber: 'Phone Number',
      assignedRole: 'Assigned Role',
      user: 'User',
      na: 'N/A',
    },
    te: {
      profileSettings: 'ప్రొఫైల్ సెట్టింగ్‌లు',
      saveChanges: 'మార్పులను సేవ్ చేయండి',
      editProfile: 'ప్రొఫైల్‌ను సవరించండి',
      personalInformation: 'వ్యక్తిగత సమాచారం',
      fullName: 'పూర్తి పేరు',
      parentId: 'తల్లిదండ్రుల ఐడి',
      emailAddress: 'ఇమెయిల్ చిరునామా',
      phoneNumber: 'ఫోన్ నంబర్',
      assignedRole: 'అప్పగించిన పాత్ర',
      user: 'వినియోగదారు',
      na: 'వర్తించదు',
    },
  };

  const t = (key) => content[isEnglish ? 'en' : 'te'][key];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    setIsEditing(false);
    setProfileData(prev => ({ ...prev, profileImage: localImage }));
    console.log('Saved profile:', profileData);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLocalImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleImageRemove = () => setLocalImage('/avatar.png');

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
                  src={localImage}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover border-4 border-blue-200"
                />
                {isEditing && (
                  <>
                    <label htmlFor="profile-image-upload" className="absolute bottom-0 right-0 bg-blue-700 text-white p-2 rounded-full cursor-pointer">
                      {localImage === '/avatar.png' ? <Camera size={18} /> : <Edit2 size={18} />}
                      <input
                        id="profile-image-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                    {localImage !== '/avatar.png' && (
                      <button onClick={handleImageRemove} className="absolute bottom-0 left-0 bg-red-600 text-white p-2 rounded-full">
                        <XCircle size={18} />
                      </button>
                    )}
                  </>
                )}
              </div>
              <h2 className="text-2xl font-bold">{profileData.name || t('user')}</h2>
              <p className="text-blue-700 bg-blue-100 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">{profileData.role || t('na')}</p>

              {/* Edit/Save buttons moved here */}
              <div className="flex justify-center items-center gap-4 mt-4"> {/* Added mt-4 for spacing */}
                {isEditing ? (
                  <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition">
                    <Save size={18} /> {t('saveChanges')}
                  </button>
                ) : (
                  <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200 transition">
                    <Edit2 size={18} /> {t('editProfile')}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Form Area */}
          <div className="lg:col-span-2">
            <div className="bg-white border rounded-xl p-8 shadow-sm">
              <h3 className="text-xl font-semibold mb-6 border-b pb-3">{t('personalInformation')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {/* Name - Kept editable */}
                <div>
                  <label className="block text-sm mb-2">{t('fullName')}</label>
                  <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5 border rounded-lg">
                    <span>{profileData.name || t('na')}</span>
                  </div>
                </div>


                {/* Parent ID - New, Read Only */}
                <div>
                  <label className="block text-sm mb-2">{t('parentId')}</label>
                  <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5 border rounded-lg">
                    <Tag size={18} /> <span>{profileData.parentId || t('na')}</span>
                  </div>
                </div>

                {/* Email - Now Read Only */}
                <div>
                  <label className="block text-sm mb-2">{t('emailAddress')}</label>
                  <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5 border rounded-lg">
                    <Mail size={18} /> <span>{profileData.email || t('na')}</span>
                  </div>
                </div>

                {/* Phone - Now Read Only */}
                <div>
                  <label className="block text-sm mb-2">{t('phoneNumber')}</label>
                  <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5 border rounded-lg">
                    <Phone size={18} /> <span>{profileData.phone || t('na')}</span>
                  </div>
                </div>

                {/* Role - Still Read Only */}
                <div>
                  <label className="block text-sm mb-2">{t('assignedRole')}</label>
                  <p className="bg-gray-50 px-4 py-2.5 border rounded-lg flex items-center gap-2">
                    <Lock size={18} /> {profileData.role || t('na')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};

export default ProfileModule;