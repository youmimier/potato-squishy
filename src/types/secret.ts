import type { ToyId } from './toy';

/** 四类秘密原型：剥 / 夹 / 塑 / 藏 */
export type SecretKind = 'peel' | 'core' | 'shape' | 'hidden';

/** 触发秘密的手势类型 */
export type SecretGesture =
  | 'swipe-h' // 横向快速划过
  | 'swipe-v' // 纵向快速划过
  | 'hold' // 长按
  | 'knead' // 揉搓
  | 'shake' // 左右甩动
  | 'tap' // 轻点
  | 'crush' // 碾碎碎片
  | 'peel-shatter'; // 剥壳直接掀碎

export interface SecretDefinition {
  id: string;
  toyId: ToyId;
  kind: SecretKind;
  /** 秘密名称，如「流心蜜」 */
  name: string;
  /** 未发现时的提示文案 */
  hint: string;
  /** 发现后的图鉴描述 */
  description: string;
  gesture: SecretGesture;
  reward: {
    exp: number;
    stickerId: string;
  };
}

export interface SecretDiscovery {
  secretId: string;
  discoveredAt: number;
}

export const SECRET_KIND_META: Record<
  SecretKind,
  { label: string; glyph: string; color: string }
> = {
  peel: { label: '剥', glyph: '剥', color: '#E59A4E' },
  core: { label: '夹', glyph: '夹', color: '#E06C7A' },
  shape: { label: '塑', glyph: '塑', color: '#8F6FB8' },
  hidden: { label: '藏', glyph: '藏', color: '#D9A441' },
};
