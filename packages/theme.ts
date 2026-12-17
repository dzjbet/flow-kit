// [name, light accent, dark accent, light canvas, dark canvas, dark surface]
export const palettes = {
  aurora: ["极光", "#674bea", "#b1a0ff", "#f8f9fc", "#12131d", "#1b1d2b"],
  ocean: ["海洋", "#0966bf", "#76caff", "#f2f8ff", "#091928", "#102538"],
  forest: ["森林", "#147552", "#6cd9ab", "#f3f9f4", "#0e1c18", "#162923"],
  sunset: ["落日", "#b54412", "#ffab76", "#fff7ef", "#231711", "#35231b"],
  sakura: ["樱花", "#b33472", "#ffa4cd", "#fff5fa", "#24141f", "#341f2e"],
  mono: ["墨色", "#333438", "#e2e2e5", "#f6f6f6", "#181818", "#242424"],
  midnight: ["午夜", "#4456a3", "#96acf9", "#f2f4fa", "#080d20", "#121b34"],
  oled: ["纯黑", "#404040", "#69e2d0", "#fafafa", "#000000", "#101010"],
} as const;
export type Palette = keyof typeof palettes;

// [data-flow-material value, Chinese label, English label]
export const materials = [
  ["solid", "柔和实体", "Soft Solid"],
  ["glass", "液态玻璃", "Liquid Glass"],
  ["ceramic", "陶瓷", "Ceramic"],
  ["metal", "缎面金属", "Satin Metal"],
  ["matte", "哑光", "Matte"],
] as const;
export type FlowMaterial = typeof materials[number][0];

export type FlowTheme = { palette: Palette; dark: boolean; accent?: string };

// Keep custom primary buttons readable even for very light or dark accents.
function luminance(hex: string) {
  return [.2126, .7152, .0722].reduce((sum, weight, i) => {
    const v = parseInt(hex.slice(i * 2 + 1, i * 2 + 3), 16) / 255;
    return sum + weight * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  }, 0);
}

export function themeStyle({ palette, dark, accent }: FlowTheme) {
  const [, light, night, canvas, deep, panel] = palettes[palette];
  const primary = accent && /^#[\da-f]{6}$/i.test(accent) ? accent : dark ? night : light;
  const ink = dark ? "#eeeef6" : "#202131";
  const surface = dark ? panel : "#ffffff";
  const lum = luminance(primary);
  const readable = dark ? lum >= .36 : lum <= .145;
  const tint = (percent: number) => `color-mix(in srgb, ${ink} ${percent}%, ${surface})`;
  return {
    colorScheme: dark ? "dark" : "light",
    color: ink,
    backgroundColor: dark ? deep : canvas,
    "--flow-bg": dark ? deep : canvas,
    "--flow-text": ink,
    "--flow-muted": tint(70),
    "--flow-surface": surface,
    "--flow-border": tint(12),
    "--flow-primary": primary,
    "--flow-on-primary": lum > .179 ? "#000000" : "#ffffff",
    "--flow-accent": readable ? primary : `color-mix(in srgb, ${ink} 70%, ${primary})`,
    "--flow-soft": `color-mix(in srgb, ${primary} ${dark ? 16 : 10}%, ${surface})`,
    "--flow-error": dark ? "#ff97a5" : "#b62240",
    "--flow-success": dark ? "#75dfaf" : "#136948",
    "--flow-warning": dark ? "#f8c66c" : "#945109",
  };
}
