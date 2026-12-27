import { useSSO } from '@clerk/expo';
import { useState } from 'react';
import { Alert } from 'react-native';

export type SocialStrategy = 'oauth_google' | 'oauth_github' | 'oauth_apple';

const useSocialAuth = () => {
  const [loadingStrategy, setLoadingStrategy] = useState<SocialStrategy | null>(null);
  const { startSSOFlow } = useSSO();

  const handleSocialAuth = async (strategy: SocialStrategy) => {
    if (loadingStrategy) return;
    setLoadingStrategy(strategy);

    try {
      const { createdSessionId, setActive } = await startSSOFlow({ strategy });

      if (!createdSessionId || !setActive) {
        Alert.alert('Sign-in incomplete', 'Sign-in did not complete. Please try again.');
        return;
      }
      await setActive({ session: createdSessionId });
    } catch (error) {
      console.error('Social sign-in failed:', error);
      Alert.alert('Error', 'Failed to sign in. Please try again.');
    } finally {
      setLoadingStrategy(null);
    }
  };

  return { handleSocialAuth, loadingStrategy };
};

export default useSocialAuth;
