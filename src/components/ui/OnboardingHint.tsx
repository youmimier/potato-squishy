import React from 'react';
import { useGameStore } from '../../store/useGameStore';

export const OnboardingHint: React.FC = () => {
  const hasInteracted = useGameStore((s) => s.hasInteracted);

  return (
    <div className={`onboarding-hint ${hasInteracted ? 'is-hidden' : ''}`} aria-hidden={hasInteracted}>
      <span>按住深捏</span>
      <i />
      <span>拖动拉扯</span>
      <i />
      <span>空白处旋转</span>
    </div>
  );
};
