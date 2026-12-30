import type { SecretDefinition } from '../types/secret';
import type { ToyId } from '../types/toy';

/**
 * V2.0 秘密系统 · 首发 4 款玩具 × (3 个常规秘密 + 1 个隐藏彩蛋)
 * 每款玩具的秘密都对应一个专属手势与专属演出。
 */
export const SECRETS: SecretDefinition[] = [
  // ==================== 原味烤红薯 ====================
  {
    id: 'rsp-peel',
    toyId: 'roasted-sweet-potato',
    kind: 'peel',
    name: '剥开焦皮',
    hint: '横向快速划过薯身，剥开焦皮',
    description: '焦皮被轻轻掀开，露出金黄流蜜的薯肉。',
    gesture: 'swipe-h',
    reward: { exp: 30, stickerId: 'sticker-rsp-peel' },
  },
  {
    id: 'rsp-core',
    toyId: 'roasted-sweet-potato',
    kind: 'core',
    name: '流心蜜',
    hint: '用力按住正中间，把流心蜜挤出来',
    description: '深压中心，温热的金色流心蜜缓缓涌出。',
    gesture: 'hold',
    reward: { exp: 30, stickerId: 'sticker-rsp-core' },
  },
  {
    id: 'rsp-shape',
    toyId: 'roasted-sweet-potato',
    kind: 'shape',
    name: '揉搓塑形',
    hint: '按住来回揉搓，把它揉成新形状',
    description: '反复揉搓后，红薯记住了你捏出的形状。',
    gesture: 'knead',
    reward: { exp: 30, stickerId: 'sticker-rsp-shape' },
  },
  {
    id: 'rsp-hidden',
    toyId: 'roasted-sweet-potato',
    kind: 'hidden',
    name: '爱心烤痕',
    hint: '找齐三个秘密后，再轻轻点它一下',
    description: '烤痕悄悄拼成了一颗爱心。',
    gesture: 'tap',
    reward: { exp: 60, stickerId: 'sticker-rsp-heart' },
  },

  // ==================== 脆皮红薯 ====================
  {
    id: 'csp-peel',
    toyId: 'crispy-sweet-potato',
    kind: 'peel',
    name: '整片剥壳',
    hint: '在蜡壳上横向快速划过，整片剥下脆壳',
    description: '蜡壳像糖片一样整片掀起，露出里面的蜂蜜软芯。',
    gesture: 'swipe-h',
    reward: { exp: 30, stickerId: 'sticker-csp-peel' },
  },
  {
    id: 'csp-core',
    toyId: 'crispy-sweet-potato',
    kind: 'core',
    name: '挤出蜂蜜馅',
    hint: '碎壳后按住软芯中心，挤出蜂蜜馅',
    description: '软芯被压出裂口，金灿灿的蜂蜜馅涌了出来。',
    gesture: 'hold',
    reward: { exp: 30, stickerId: 'sticker-csp-core' },
  },
  {
    id: 'csp-shape',
    toyId: 'crispy-sweet-potato',
    kind: 'shape',
    name: '糖壳拼图',
    hint: '把掉落的脆壳碎片碾碎 10 片',
    description: '碎片被碾成细碎的糖渣，拼成一张糖壳拼图。',
    gesture: 'crush',
    reward: { exp: 30, stickerId: 'sticker-csp-shape' },
  },
  {
    id: 'csp-hidden',
    toyId: 'crispy-sweet-potato',
    kind: 'hidden',
    name: '金箔碎片',
    hint: '试试用一次剥壳直接把整颗壳掀碎',
    description: '整片蜡壳应声而碎，碎片里闪着金箔的光。',
    gesture: 'peel-shatter',
    reward: { exp: 60, stickerId: 'sticker-csp-gold' },
  },

  // ==================== 紫薯奶油 ====================
  {
    id: 'pyc-peel',
    toyId: 'purple-yam-cream',
    kind: 'peel',
    name: '抹开双色纹',
    hint: '横向快速划过紫薯表面，把双色奶油纹抹开',
    description: '紫薯泥与鲜奶油轻轻融成一片丝滑奶霜。',
    gesture: 'swipe-h',
    reward: { exp: 30, stickerId: 'sticker-pyc-peel' },
  },
  {
    id: 'pyc-core',
    toyId: 'purple-yam-cream',
    kind: 'core',
    name: '切开看三层',
    hint: '纵向快速划过，切开看看里面的分层',
    description: '切面露出紫薯泥、香草奶油和麻薯芯三层夹心。',
    gesture: 'swipe-v',
    reward: { exp: 30, stickerId: 'sticker-pyc-core' },
  },
  {
    id: 'pyc-shape',
    toyId: 'purple-yam-cream',
    kind: 'shape',
    name: '挤出奶油芯',
    hint: '按住顶部不放，挤出绵密鲜奶油芯',
    description: '绵密香草奶油从中心缓缓涌出，软糯香甜。',
    gesture: 'hold',
    reward: { exp: 30, stickerId: 'sticker-pyc-shape' },
  },
  {
    id: 'pyc-hidden',
    toyId: 'purple-yam-cream',
    kind: 'hidden',
    name: '糖珠笑脸',
    hint: '找齐三个秘密后，再轻轻点它一下',
    description: '五颗糖珠悄悄排成了一张笑脸。',
    gesture: 'tap',
    reward: { exp: 60, stickerId: 'sticker-pyc-smile' },
  },

  // ==================== 蜜桃果冻 ====================
  {
    id: 'pj-peel',
    toyId: 'peach-jelly',
    kind: 'peel',
    name: '切开看果肉',
    hint: '纵向快速划过果冻，切开看看里面',
    description: '切面里藏着粉嫩果肉和一颗颗爆珠。',
    gesture: 'swipe-v',
    reward: { exp: 30, stickerId: 'sticker-pj-peel' },
  },
  {
    id: 'pj-core',
    toyId: 'peach-jelly',
    kind: 'core',
    name: '戳破爆珠',
    hint: '切开之后，轻点果冻戳破爆珠',
    description: '爆珠在指尖啵地破开，溅出清甜果汁。',
    gesture: 'tap',
    reward: { exp: 30, stickerId: 'sticker-pj-core' },
  },
  {
    id: 'pj-shape',
    toyId: 'peach-jelly',
    kind: 'shape',
    name: '摇晃脱模',
    hint: '按住左右快速来回甩动，把果冻摇脱模',
    description: '果冻晃悠悠地脱了模，在盘子上弹了两下。',
    gesture: 'shake',
    reward: { exp: 30, stickerId: 'sticker-pj-shape' },
  },
  {
    id: 'pj-hidden',
    toyId: 'peach-jelly',
    kind: 'hidden',
    name: '双桃心',
    hint: '找齐三个秘密后，再轻轻点它一下',
    description: '果冻里浮出两颗并排的小桃心。',
    gesture: 'tap',
    reward: { exp: 60, stickerId: 'sticker-pj-heart' },
  },
];

export const SECRET_MAP: Record<string, SecretDefinition> = SECRETS.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<string, SecretDefinition>,
);

export function getSecretsForToy(toyId: ToyId): SecretDefinition[] {
  return SECRETS.filter((s) => s.toyId === toyId);
}

export function getRegularSecrets(toyId: ToyId): SecretDefinition[] {
  return getSecretsForToy(toyId).filter((s) => s.kind !== 'hidden');
}

export function getHiddenSecret(toyId: ToyId): SecretDefinition | undefined {
  return getSecretsForToy(toyId).find((s) => s.kind === 'hidden');
}

/** 发现链线索：每款玩具由哪款玩具引出 */
export const TOY_CLUES: Record<ToyId, { from: ToyId | null; text: string }> = {
  'roasted-sweet-potato': { from: null, text: '研究所的起点' },
  'crispy-sweet-potato': { from: 'roasted-sweet-potato', text: '更脆的亲戚' },
  'purple-yam-cream': { from: 'roasted-sweet-potato', text: '软软的表亲' },
  'peach-jelly': { from: 'purple-yam-cream', text: '会晃的果冻' },
};
