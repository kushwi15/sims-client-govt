// src/context/ProfileContext.jsx
import React, { createContext, useState, useContext } from 'react';
export let role = "admin";

const ProfileContext = createContext();

export const ProfileProvider = ({ children }) => {
  const userprofileval = JSON.parse(localStorage.getItem('userprofile'));
  const [profileData, setProfileData] = useState({
    name: userprofileval.full_name,
    email: userprofileval.email,
    phone: userprofileval.phone,
    role: 'Admin',
    profileImage: userprofileval.profileImage,
    subscriptionActive: userprofileval.is_active, // Added: true if subscription is active
    subscriptionExpiryDate: userprofileval.renewalDate // Added: Expiry date in YYYY-MM-DD format
  });

  return (
    <ProfileContext.Provider value={{ profileData, setProfileData }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);