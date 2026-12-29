import React from 'react';
import { Wrench, X } from 'lucide-react';
import { useDebugStore } from '../../store/useDebugStore';

/**
 * Dev-only Material, Lighting, Bag, Shard & Soft-Body Inspection Toolbar.
 * Strictly gated behind `import.meta.env.DEV` so it is dead-code-eliminated
 * and NEVER appears in production player builds!
 */
export const DevInspectorPanel: React.FC = () => {
  if (!import.meta.env.DEV) return null;

  const panelOpen = useDebugStore((s) => s.panelOpen);
  const lightingMode = useDebugStore((s) => s.lightingMode);
  const cameraPreset = useDebugStore((s) => s.cameraPreset);
  const bagInspect = useDebugStore((s) => s.bagInspect);
  const shardInspect = useDebugStore((s) => s.shardInspect);
  const deformInspect = useDebugStore((s) => s.deformInspect);

  const setPanelOpen = useDebugStore((s) => s.setPanelOpen);
  const setLightingMode = useDebugStore((s) => s.setLightingMode);
  const setCameraPreset = useDebugStore((s) => s.setCameraPreset);
  const toggleBagInspect = useDebugStore((s) => s.toggleBagInspect);
  const toggleShardInspect = useDebugStore((s) => s.toggleShardInspect);
  const toggleDeformInspect = useDebugStore((s) => s.toggleDeformInspect);
  const resetAll = useDebugStore((s) => s.resetAll);

  return (
    <aside className="dev-inspector-wrap" aria-label="开发调试面板">
      {!panelOpen ? (
        <button
          type="button"
          className="dev-inspector-fab"
          onClick={() => setPanelOpen(true)}
          title="打开开发检查工具（仅 DEV 可见）"
        >
          <Wrench size={14} />
          <span>DEV 检查</span>
        </button>
      ) : (
        <div className="dev-inspector-card">
          <div className="dev-inspector-head">
            <span>DEV 材质与交互检查</span>
            <button
              type="button"
              className="dev-close-btn"
              onClick={() => setPanelOpen(false)}
              aria-label="关闭开发检查"
            >
              <X size={14} />
            </button>
          </div>

          <div className="dev-section">
            <span className="dev-label">光照模式</span>
            <div className="dev-btn-row">
              <button
                type="button"
                className={`dev-chip ${lightingMode === 'normal' ? 'is-on' : ''}`}
                onClick={() => setLightingMode('normal')}
              >
                正常光照
              </button>
              <button
                type="button"
                className={`dev-chip ${lightingMode === 'side' ? 'is-on' : ''}`}
                onClick={() => setLightingMode('side')}
              >
                侧光
              </button>
            </div>
          </div>

          <div className="dev-section">
            <span className="dev-label">镜头检查</span>
            <div className="dev-btn-row">
              <button
                type="button"
                className={`dev-chip ${cameraPreset === 'default' ? 'is-on' : ''}`}
                onClick={() => setCameraPreset('default')}
              >
                默认 3/4
              </button>
              <button
                type="button"
                className={`dev-chip ${cameraPreset === 'closeup' ? 'is-on' : ''}`}
                onClick={() => setCameraPreset('closeup')}
              >
                材质近景
              </button>
              <button
                type="button"
                className={`dev-chip ${cameraPreset === 'angle' ? 'is-on' : ''}`}
                onClick={() => setCameraPreset('angle')}
              >
                侧角旋转
              </button>
            </div>
          </div>

          <div className="dev-section">
            <span className="dev-label">网格与碰撞检查</span>
            <div className="dev-btn-row">
              <button
                type="button"
                className={`dev-chip ${bagInspect ? 'is-on' : ''}`}
                onClick={toggleBagInspect}
              >
                包装袋检查
              </button>
              <button
                type="button"
                className={`dev-chip ${shardInspect ? 'is-on' : ''}`}
                onClick={toggleShardInspect}
              >
                碎片碰撞
              </button>
              <button
                type="button"
                className={`dev-chip ${deformInspect ? 'is-on' : ''}`}
                onClick={toggleDeformInspect}
              >
                软体形变
              </button>
            </div>
          </div>

          <button type="button" className="dev-reset-btn" onClick={resetAll}>
            重置全部检查项
          </button>
        </div>
      )}
    </aside>
  );
};
