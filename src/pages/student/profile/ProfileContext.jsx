// src/context/ProfileContext.jsx
import React, { createContext, useState, useContext } from 'react';
export let role = "student";

const ProfileContext = createContext();

export const ProfileProvider = ({ children }) => {
  const userprofileval = JSON.parse(localStorage.getItem('userprofile'));
  const [profileData, setProfileData] = useState({
    name: userprofileval.full_name,
    phone: userprofileval.phone,
    role: 'Student',
    lastLogin: userprofileval.last_login,
    school: userprofileval.school_name,
    profileImage: userprofileval.profileImage,
    class: userprofileval.class_id,
    section: userprofileval.section,
  });

  return (
    <ProfileContext.Provider value={{ profileData, setProfileData }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
