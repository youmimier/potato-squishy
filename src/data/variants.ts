import * as THREE from 'three';
import type { ToyId, ToyVisualPalette } from '../types/toy';

/**
 * 口味变体：同一套手感与交互，只换配色与材质色相。
 * 参考抖音兴趣卡的「草莓黑巧 / 抹茶奶盖 / 莓果白巧」——一套交互，多个变体。
 */
export interface ToyVariant {
  id: string;
  name: string;
  /** 一句话口味描述 */
  tagline: string;
  /** 色相偏移（度），0 = 原味 */
  hueShift: number;
  /** 饱和度倍率 */
  saturation: number;
  /** 明度倍率 */
  lightness: number;
  /** 变体主题色（UI 色块、背景、盘子） */
  palette: ToyVisualPalette;
  /** 材质附加色（可选） */
  material?: {
    attenuationColor?: string;
    emissive?: string;
    sheenColor?: string;
  };
  /** 脆壳/碎片染色（仅脆皮红薯使用，乘色） */
  shellTint?: string;
  /** 脆壳自发光（仅脆皮红薯使用） */
  shellEmissive?: string;
}

export const TOY_VARIANTS: Record<ToyId, ToyVariant[]> = {
  'roasted-sweet-potato': [
    {
      id: 'classic',
      name: '原味烤红薯',
      tagline: '焦褐薯皮 · 流油蜜肉',
      hueShift: 0,
      saturation: 1,
      lightness: 1,
      palette: {
        primary: '#8A3B31',
        secondary: '#4E201C',
        highlight: '#F6AA1C',
        accent: '#C96A0C',
        plateTint: '#D9C3A8',
        studioBgTop: '#F3EAE0',
        studioBgBottom: '#DFCEBA',
      },
    },
    {
      id: 'honey',
      name: '蜜薯',
      tagline: '金黄蜜心 · 更甜一点',
      hueShift: 8,
      saturation: 1.1,
      lightness: 1.06,
      palette: {
        primary: '#C98A3A',
        secondary: '#8A5A22',
        highlight: '#FFD98A',
        accent: '#E0A24A',
        plateTint: '#E6D2B4',
        studioBgTop: '#F8F0E2',
        studioBgBottom: '#E8D6B8',
      },
    },
    {
      id: 'purple',
      name: '紫薯',
      tagline: '紫皮紫心 · 软糯加倍',
      hueShift: -105,
      saturation: 0.95,
      lightness: 0.98,
      palette: {
        primary: '#7A4E9A',
        secondary: '#4A2C66',
        highlight: '#E2C8F5',
        accent: '#A87CC8',
        plateTint: '#D8CCE2',
        studioBgTop: '#F4EFF8',
        studioBgBottom: '#E2D8EC',
      },
    },
  ],
  'crispy-sweet-potato': [
    {
      id: 'caramel',
      name: '焦糖脆壳',
      tagline: '琥珀糖壳 · 蜜心薯肉',
      hueShift: 0,
      saturation: 1,
      lightness: 1,
      shellTint: '#FFFFFF',
      palette: {
        primary: '#C97524',
        secondary: '#8F4410',
        highlight: '#F6C46A',
        accent: '#D48735',
        plateTint: '#393432',
        studioBgTop: '#F0EAE1',
        studioBgBottom: '#D9CCBD',
      },
    },
    {
      id: 'matcha',
      name: '抹茶脆壳',
      tagline: '茶香糖壳 · 清爽回甘',
      hueShift: 95,
      saturation: 0.95,
      lightness: 1.02,
      shellTint: '#8FD08A',
      shellEmissive: '#3E6B2E',
      palette: {
        primary: '#7FA35A',
        secondary: '#4F6E34',
        highlight: '#DCEFC0',
        accent: '#9CBE78',
        plateTint: '#3A3F34',
        studioBgTop: '#F0F3EA',
        studioBgBottom: '#D8E0CC',
      },
    },
    {
      id: 'berry',
      name: '莓果脆壳',
      tagline: '莓粉糖壳 · 酸甜少女心',
      hueShift: -45,
      saturation: 1.05,
      lightness: 1.0,
      shellTint: '#FF8FB0',
      shellEmissive: '#7A2A44',
      palette: {
        primary: '#D46A84',
        secondary: '#9A3E58',
        highlight: '#FFD0DA',
        accent: '#E88CA2',
        plateTint: '#3E3438',
        studioBgTop: '#F5ECEF',
        studioBgBottom: '#E4D2D8',
      },
    },
  ],
  'purple-yam-cream': [
    {
      id: 'purple-yam',
      name: '紫薯奶油',
      tagline: '紫薯泥 · 香草奶油',
      hueShift: 0,
      saturation: 1,
      lightness: 1,
      palette: {
        primary: '#6E4380',
        secondary: '#4A2859',
        highlight: '#F5EEE3',
        accent: '#8E64A0',
        plateTint: '#3E393B',
        studioBgTop: '#EEEBE8',
        studioBgBottom: '#D7D0CE',
      },
    },
    {
      id: 'taro',
      name: '芋泥奶油',
      tagline: '淡紫芋泥 · 更绵密',
      hueShift: 22,
      saturation: 0.78,
      lightness: 1.1,
      palette: {
        primary: '#9A82C4',
        secondary: '#6E5A96',
        highlight: '#FFF6EC',
        accent: '#B8A2DC',
        plateTint: '#3E3A40',
        studioBgTop: '#F2EFF6',
        studioBgBottom: '#DED8E8',
      },
    },
    {
      id: 'matcha',
      name: '抹茶奶油',
      tagline: '茶绿奶油 · 微苦回甘',
      hueShift: -150,
      saturation: 0.9,
      lightness: 1.02,
      palette: {
        primary: '#6E8F4E',
        secondary: '#4A6632',
        highlight: '#FFF6EC',
        accent: '#8FB56A',
        plateTint: '#3A3F34',
        studioBgTop: '#EFF2EA',
        studioBgBottom: '#D8E0CC',
      },
    },
  ],
  'peach-jelly': [
    {
      id: 'peach',
      name: '蜜桃果冻',
      tagline: '白桃清透 · 水润 Q 弹',
      hueShift: 0,
      saturation: 1,
      lightness: 1,
      palette: {
        primary: '#DC8B8E',
        secondary: '#C46670',
        highlight: '#F5EFE5',
        accent: '#E39FA1',
        plateTint: '#3D3837',
        studioBgTop: '#F0ECE7',
        studioBgBottom: '#DAD0CA',
      },
    },
    {
      id: 'matcha',
      name: '抹茶奶冻',
      tagline: '茶绿清透 · 微苦回甘',
      hueShift: 130,
      saturation: 0.9,
      lightness: 1.02,
      palette: {
        primary: '#7FA35A',
        secondary: '#5A7E3E',
        highlight: '#F4FBEC',
        accent: '#A8CF8E',
        plateTint: '#3A3F34',
        studioBgTop: '#F0F3EA',
        studioBgBottom: '#D8E0CC',
      },
      material: {
        attenuationColor: '#8FBF6A',
        emissive: '#A8CF8E',
      },
    },
    {
      id: 'berry',
      name: '莓果果冻',
      tagline: '莓红透亮 · 酸甜爆汁',
      hueShift: -22,
      saturation: 1.12,
      lightness: 0.98,
      palette: {
        primary: '#D46A8E',
        secondary: '#A8406A',
        highlight: '#FFE4EE',
        accent: '#E88CB0',
        plateTint: '#3E3438',
        studioBgTop: '#F5ECEF',
        studioBgBottom: '#E4D2DA',
      },
      material: {
        attenuationColor: '#E86A96',
        emissive: '#F08CB4',
      },
    },
  ],
};

export const DEFAULT_VARIANT_ID: Record<ToyId, string> = {
  'roasted-sweet-potato': 'classic',
  'crispy-sweet-potato': 'caramel',
  'purple-yam-cream': 'purple-yam',
  'peach-jelly': 'peach',
};

export function getVariantsForToy(toyId: ToyId): ToyVariant[] {
  return TOY_VARIANTS[toyId];
}

export function getVariant(toyId: ToyId, variantId?: string): ToyVariant {
  const list = TOY_VARIANTS[toyId];
  return list.find((v) => v.id === variantId) ?? list[0];
}

export function isDefaultVariant(toyId: ToyId, variant: ToyVariant): boolean {
  return variant.id === DEFAULT_VARIANT_ID[toyId];
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * 对几何体顶点色做色相/饱和度/明度变换（用于紫薯奶油、蜜桃果冻等顶点色模型）。
 */
export function applyVariantToColorAttribute(
  geometry: THREE.BufferGeometry,
  variant: ToyVariant,
): void {
  if (variant.hueShift === 0 && variant.saturation === 1 && variant.lightness === 1) return;
  const attr = geometry.attributes.color as THREE.BufferAttribute | undefined;
  if (!attr) return;

  const arr = attr.array as Float32Array;
  const color = new THREE.Color();
  const hsl = { h: 0, s: 0, l: 0 };
  const shift = variant.hueShift / 360;

  for (let i = 0; i < arr.length; i += 3) {
    color.setRGB(arr[i], arr[i + 1], arr[i + 2]);
    color.getHSL(hsl, THREE.SRGBColorSpace);
    hsl.h = (hsl.h + shift + 1) % 1;
    hsl.s = clamp01(hsl.s * variant.saturation);
    hsl.l = clamp01(hsl.l * variant.lightness);
    color.setHSL(hsl.h, hsl.s, hsl.l, THREE.SRGBColorSpace);
    arr[i] = color.r;
    arr[i + 1] = color.g;
    arr[i + 2] = color.b;
  }
  attr.needsUpdate = true;
}

/**
 * 对 CanvasTexture 的像素做色相/饱和度/明度变换（用于烤红薯、脆皮红薯的写实贴图）。
 */
export function applyVariantToTexture(
  texture: THREE.Texture | null | undefined,
  variant: ToyVariant,
): void {
  if (!texture) return;
  if (variant.hueShift === 0 && variant.saturation === 1 && variant.lightness === 1) return;

  const canvas = texture.image as HTMLCanvasElement | undefined;
  if (!canvas || typeof canvas.getContext !== 'function') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const color = new THREE.Color();
  const hsl = { h: 0, s: 0, l: 0 };
  const rgb = { r: 0, g: 0, b: 0 };
  const shift = variant.hueShift / 360;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    color.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, THREE.SRGBColorSpace);
    color.getHSL(hsl, THREE.SRGBColorSpace);
    hsl.h = (hsl.h + shift + 1) % 1;
    hsl.s = clamp01(hsl.s * variant.saturation);
    hsl.l = clamp01(hsl.l * variant.lightness);
    color.setHSL(hsl.h, hsl.s, hsl.l, THREE.SRGBColorSpace);
    color.getRGB(rgb, THREE.SRGBColorSpace);
    d[i] = Math.round(rgb.r * 255);
    d[i + 1] = Math.round(rgb.g * 255);
    d[i + 2] = Math.round(rgb.b * 255);
  }
  ctx.putImageData(img, 0, 0);
  texture.needsUpdate = true;
}
