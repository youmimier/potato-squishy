import React from 'react';
import { Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export const CrispyStatusPill: React.FC = () => {
  const currentToyId = useGameStore((s) => s.currentToyId);
  const crustPhase = useGameStore((s) => s.crustPhase);
  const crustIntegrity = useGameStore((s) => s.crustIntegrity);
  const remainingShards = useGameStore((s) => s.remainingShards);
  const bagged = useGameStore((s) => s.bagged);

  if (currentToyId !== 'crispy-sweet-potato') return null;

  const pct = Math.round(crustIntegrity * 100);

  return (
    <div className="crispy-status-pill" role="status" aria-live="polite">
      <Sparkles size={14} className="crispy-status-icon" />
      {crustPhase === 'intact' && (
        <span className="crispy-status-text">
          点击或按压焦糖蜡壳 · 触发独一无二的裂纹与碎裂
        </span>
      )}
      {(crustPhase === 'cracking' || crustPhase === 'lifting') && (
        <div className="crispy-progress-wrap">
          <span className="crispy-status-text">
            {crustPhase === 'lifting'
              ? '局部糖壳翘起脱落中 · 再按压即可大面积碎裂'
              : '细小裂纹蔓延中 · 继续按压捏碎糖壳'}
          </span>
          <div className="crispy-bar">
            <div className="crispy-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}
      {crustPhase === 'shattered' && (
        <span className="crispy-status-text">
          软芯已露出！可揉捏内芯
          {remainingShards > 0
            ? ` · 点击二次碾碎或拖动扫开（${bagged ? '袋中' : '桌面'} ${remainingShards} 片）`
            : ' · 碎片已全部碾碎，点下方「复原」重新裹壳'}
        </span>
      )}
    </div>
  );
};
