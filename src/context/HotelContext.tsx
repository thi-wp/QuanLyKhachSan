import React, { createContext, useContext, useState, useEffect } from 'react';

interface HotelProfile {
  name: string;
  logo: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
}

interface HotelContextType {
  profile: HotelProfile;
  updateProfile: (profile: HotelProfile) => void;
}

const DEFAULT_PROFILE: HotelProfile = {
  name: 'GoldenStay Concierge',
  logo: 'https://picsum.photos/seed/hotel/200/200',
  address: '123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh',
  phone: '028 3822 1234',
  email: 'contact@goldenstay.com',
  currency: 'VNĐ',
};

const HotelContext = createContext<HotelContextType | undefined>(undefined);

export function HotelProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<HotelProfile>(() => {
    const saved = localStorage.getItem('hotel_profile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  const updateProfile = (newProfile: HotelProfile) => {
    setProfile(newProfile);
    localStorage.setItem('hotel_profile', JSON.stringify(newProfile));
  };

  return (
    <HotelContext.Provider value={{ profile, updateProfile }}>
      {children}
    </HotelContext.Provider>
  );
}

export function useHotel() {
  const context = useContext(HotelContext);
  if (context === undefined) {
    throw new Error('useHotel must be used within a HotelProvider');
  }
  return context;
}
