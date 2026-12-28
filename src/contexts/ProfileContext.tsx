import { useAuth } from '@clerk/expo';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import * as profileApi from '@/services/profileApi';
import { wakeServers } from '@/services/wakeServers';
import type { UserProfile } from '@/types/profile';

type ProfileContextType = {
  /** null while loading, or when the user has not completed onboarding. */
  profile: UserProfile | null;
  status: 'loading' | 'ready' | 'error';
  reload: () => Promise<void>;
  save: (profile: UserProfile) => Promise<void>;
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const ProfileProvider = ({ children }: { children: React.ReactNode }) => {
  const { userId } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [status, setStatus] = useState<ProfileContextType['status']>('loading');

  const load = useCallback(
    () =>
      profileApi
        .fetchProfile()
        .then((savedProfile) => {
          setProfile(savedProfile);
          setStatus('ready');
        })
        .catch((error) => {
          console.error('Could not load the profile:', error);
          setStatus('error');
        }),
    [],
  );

  const reload = useCallback(async () => {
    setStatus('loading');
    await load();
  }, [load]);

  const save = useCallback(async (nextProfile: UserProfile) => {
    await profileApi.saveProfile(nextProfile);
    setProfile(nextProfile);
  }, []);

  useEffect(wakeServers, []);

  useEffect(() => {
    if (userId) load();
  }, [userId, load]);

  return (
    <ProfileContext.Provider value={{ profile, status, reload, save }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within ProfileProvider');
  }
  return context;
};
