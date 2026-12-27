import { AnimationObject } from 'lottie-react-native';

export interface OnboardingSlideData {
  id: number;
  animation: AnimationObject;
  text: string;
  textColor: string;
  backgroundColor: string;
}

export const ONBOARDING_SLIDES: OnboardingSlideData[] = [
  {
    id: 1,
    animation: require('@assets/animations/welcome.json'),
    text: 'Welcome To EatRight',
    textColor: '#059669', // Emerald Green
    backgroundColor: '#FFFFFF', // Pure White
  },
  {
    id: 2,
    animation: require('@assets/animations/plan-meals.json'),
    text: 'Plan Your Meals With Ease',
    textColor: '#064E3B', // Deep Forest Green (for contrast)
    backgroundColor: '#ECFDF5', // Soft Mint/Light Emerald
  },
  {
    id: 3,
    animation: require('@assets/animations/track-progress.json'),
    text: 'And Track Your Progress',
    textColor: '#059669', // Emerald Green
    backgroundColor: '#FFFFFF', // Pure White
  },
];
