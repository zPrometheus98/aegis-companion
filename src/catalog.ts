import type { CoreVariant, MascotVariant, ThemeId } from "./types";

export const THEMES: { id: ThemeId; label: string }[] = [
  { id: "cyan", label: "Obsidian Cyan" },
  { id: "crimson", label: "Mechanicus Crimson" },
  { id: "gold", label: "Orokin Gold" },
  { id: "emerald", label: "Emerald Matrix" },
];

export const CORE_VARIANTS: { id: CoreVariant; label: string }[] = [
  { id: "aegis", label: "Aegis" },
  { id: "singularity", label: "Singularity" },
  { id: "prism", label: "Prism" },
  { id: "pulse", label: "Pulse" },
  { id: "hextech", label: "LoL Hextech" },
  { id: "mechanicus", label: "WH40k Cog" },
  { id: "ender", label: "MC Ender" },
  { id: "void", label: "WF Void" },
];

export const MASCOT_VARIANTS: { id: MascotVariant; label: string }[] = [
  { id: "owl", label: "Owl" },
  { id: "fox", label: "Fox" },
  { id: "cat", label: "Cat" },
  { id: "ghost", label: "Ghost" },
  { id: "poro", label: "LoL Poro" },
  { id: "blitz", label: "LoL Blitz" },
  { id: "servoskull", label: "WH40k Skull" },
  { id: "spacemarine", label: "WH40k Marine" },
  { id: "allay", label: "MC Allay" },
  { id: "creeper", label: "MC Creeper" },
  { id: "ordis", label: "WF Ordis" },
  { id: "excalibur", label: "WF Excalibur" },
  { id: "umbra", label: "WF Umbra" },
  { id: "bt7274", label: "TF2 BT-7274" },
  { id: "claptrap", label: "BL Claptrap" },
  { id: "v1", label: "UK V1" },
  { id: "hk47", label: "SW HK-47" },
  { id: "glados", label: "Portal GLaDOS" },
  { id: "tachikoma", label: "GitS Tachikoma" },
];

export const HD_MASCOT_ASSETS: Record<MascotVariant, string> = {
  owl: "/assets/aegis-mascot.png",
  fox: "/assets/mascots/fox.png",
  cat: "/assets/mascots/cat.png",
  ghost: "/assets/mascots/ghost.png",
  poro: "/assets/mascots/poro.png",
  blitz: "/assets/mascots/blitz.png",
  servoskull: "/assets/mascots/servoskull.png",
  spacemarine: "/assets/mascots/spacemarine.png",
  allay: "/assets/mascots/allay.png",
  creeper: "/assets/mascots/creeper.png",
  ordis: "/assets/mascots/ordis.png",
  excalibur: "/assets/mascots/excalibur.png",
  umbra: "/assets/mascots/umbra.png",
  bt7274: "/assets/mascots/bt7274.png",
  claptrap: "/assets/mascots/claptrap.png",
  v1: "/assets/mascots/v1.png",
  hk47: "/assets/mascots/hk47.png",
  glados: "/assets/mascots/glados.png",
  tachikoma: "/assets/mascots/tachikoma.png",
};
