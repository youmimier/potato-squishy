import React from 'react';
import { useGameStore } from '../../store/useGameStore';

export const OnboardingHint: React.FC = () => {
  const hasInteracted = useGameStore((s) => s.hasInteracted);

  return (
    <div className={`onboarding-hint ${hasInteracted ? 'is-hidden' : ''}`} aria-hidden={hasInteracted}>
      <span>轻点按压</span>
      <i />
      <span>长按深陷</span>
      <i />
      <span>拖动拉伸</span>
      <i />
      <span>空白处拖拽旋转</span>
    </div>
  );
};
