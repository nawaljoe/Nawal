export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, t0: number, d: number) => clamp((t - t0) / d);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeBack = (x: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const fmt = (n: number, dec = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
export function rand(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
export const W = 1080;
export const H = 1920;
export const GOLD = "#F2C14E";
export const GOLD_LIGHT = "#FFE08A";
export const NAVY = "#06143A";
export const FONT_H = "'Sora', 'Inter', sans-serif";
export const FONT_B = "'Inter', sans-serif";
