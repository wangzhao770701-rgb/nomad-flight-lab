export type MaterialId =
  | "cordura_1000d"
  | "hypalon"
  | "aluminum_7075"
  | "titanium_grade5"
  | "polymer_molle";

export interface Material {
  id: MaterialId;
  name: string;
  finish: "matte" | "semi_gloss" | "gloss";
  colorFamily: "black" | "grey" | "earth" | "signal";
}

export type WeightClass = "ultra_light" | "balanced" | "heavy_duty";

export interface Weight {
  grams: number;
  class: WeightClass;
}

export type CompatibilityMount =
  | "molle"
  | "molle_horizontal"
  | "cobra_buckle"
  | "carabiner"
  | "belt_45mm"
  | "hook_and_loop";

export interface Compatibility {
  primaryMount: CompatibilityMount;
  secondaryMounts?: CompatibilityMount[];
  recommendedCapacityKg: number;
}

export interface AttachmentModule {
  id: string;
  handle: string;
  label: string;
  material: MaterialId;
  weight: Weight;
  compatibility: Compatibility;
}

export interface LoadoutSuggestion {
  baseModuleHandle: string;
  recommendedHandle: string;
  rationale: string;
}

export const MATERIAL_PRESETS: Record<MaterialId, Material> = {
  cordura_1000d: {
    id: "cordura_1000d",
    name: "CORDURA® 1000D",
    finish: "matte",
    colorFamily: "black",
  },
  hypalon: {
    id: "hypalon",
    name: "Hypalon Composite",
    finish: "semi_gloss",
    colorFamily: "black",
  },
  aluminum_7075: {
    id: "aluminum_7075",
    name: "7075-T6 Aluminum",
    finish: "semi_gloss",
    colorFamily: "signal",
  },
  titanium_grade5: {
    id: "titanium_grade5",
    name: "Grade 5 Titanium",
    finish: "matte",
    colorFamily: "grey",
  },
  polymer_molle: {
    id: "polymer_molle",
    name: "Reinforced Polymer MOLLE",
    finish: "matte",
    colorFamily: "earth",
  },
};

export const LOADOUT_SUGGESTIONS: LoadoutSuggestion[] = [
  {
    baseModuleHandle: "cobra-buckle-module",
    recommendedHandle: "tactical-lanyard-module",
    rationale: "Cobra 扣适合作为锁点，推荐搭配战术挂绳完成完整挂载回路。",
  },
  {
    baseModuleHandle: "shoulder-strap-anchor",
    recommendedHandle: "quick-release-d-ring",
    rationale: "肩带锚点配合快拆 D 环，可以快速切换相机 / 装备挂点。",
  },
];

