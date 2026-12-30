export type ToyId =
  | 'roasted-sweet-potato'
  | 'crispy-sweet-potato'
  | 'purple-yam-cream'
  | 'peach-jelly';

export type MaterialKind =
  | 'soft-dough'
  | 'crispy-wax'
  | 'cream'
  | 'jelly'
  | 'slime'
  | 'mochi'
  | 'sand'
  | 'crystal'
  | 'mousse';

export type MaterialBehaviorMode =
  | 'foam'
  | 'jelly'
  | 'slime'
  | 'mochi'
  | 'cream'
  | 'sand'
  | 'crystal'
  | 'mousse';

export type MaterialPresetId =
  | 'slow-foam'
  | 'bouncy-jelly'
  | 'stretchy-slime'
  | 'mochi-dough'
  | 'whipped-cream'
  | 'kinetic-sand'
  | 'crystal-putty'
  | 'cloud-mousse';

export type CrustPhase = 'intact' | 'cracking' | 'lifting' | 'shattered';

export interface ToyPhysicsParams {
  /** 柔软度 0..1 */
  softness: number;
  /** 弹性 0..1 */
  elasticity: number;
  /** 黏稠/记忆慢回弹感 0..1 */
  viscosity: number;
  /** 按压阻力 0..1 */
  resistance: number;
  /** 回弹速度 0..1 */
  recovery: number;
  /** 表面摩擦感 0..1 */
  friction: number;
  /** 脆裂程度 0..1 (仅脆皮模式生效) */
  brittleness: number;
}

export interface ToyVisualPalette {
  primary: string;
  secondary: string;
  highlight: string;
  accent: string;
  plateTint: string;
  studioBgTop: string;
  studioBgBottom: string;
}

export interface ToyDefinition {
  id: ToyId;
  name: string;
  enName: string;
  series: string;
  rarity: '经典' | '人气' | '手作' | '限定';
  materialKind: MaterialKind;
  materialLabel: string;
  feelTags: string[];
  tagline: string;
  description: string;
  hasCrispyShell: boolean;
  defaultPhysics: ToyPhysicsParams;
  palette: ToyVisualPalette;
}

export interface ToyCollectionRecord {
  collected: boolean;
  collectedAt: string | null;
  squishCount: number;
  crackCount: number;
  shardCrushCount: number;
}
