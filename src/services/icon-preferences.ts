export const iconOptions = {
  iconLibrary: { material: "Material Symbols", phosphor: "Phosphor" },
  materialShape: { rounded: "Rounded", outlined: "Standard", sharp: "Sharp" },
  materialFill: { auto: "Default", filled: "Filled", outline: "Outline" },
  phosphorWeight: { thin: "Thin", light: "Light", regular: "Regular", bold: "Bold", fill: "Filled", duotone: "Duotone" },
} as const;

export type IconPreferences = {
  [K in keyof typeof iconOptions]: keyof (typeof iconOptions)[K] & string;
};

export const defaultIconPreferences: IconPreferences = {
  iconLibrary: "phosphor",
  materialShape: "rounded",
  materialFill: "auto",
  phosphorWeight: "bold",
};

export const iconPreferenceKeys = Object.keys(iconOptions) as (keyof IconPreferences)[];

export function readIconPreferences(saved: Partial<Record<keyof IconPreferences, unknown>>): IconPreferences {
  const preferences = { ...defaultIconPreferences };
  function restore<K extends keyof IconPreferences>(key: K) {
    const value = saved[key];
    if (typeof value === "string" && Object.hasOwn(iconOptions[key], value)) {
      preferences[key] = value as IconPreferences[K];
    }
  }
  iconPreferenceKeys.forEach(restore);
  return preferences;
}
