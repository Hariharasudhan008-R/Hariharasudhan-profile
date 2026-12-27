export interface EffectOption<T extends string> {
  id: T;
  name: string;
  description: string;
}

const ANIME_CHARS = [
  { id: 'sl-jinwoo', name: 'Sung Jinwoo', series: 'Solo Leveling', power: 'Shadow Monarch Arise' },
  { id: 'sl-igris', name: 'Igris', series: 'Solo Leveling', power: 'Blood-Red Commander' },
  { id: 'sl-beru', name: 'Beru', series: 'Solo Leveling', power: 'Ant King Swarm' },
  { id: 'sl-chahaein', name: 'Cha Hae-In', series: 'Solo Leveling', power: 'Sword of Light' },
  { id: 'sl-thomas', name: 'Thomas Andre', series: 'Solo Leveling', power: 'Goliath Impact' },
  { id: 'sl-ashborn', name: 'Ashborn', series: 'Solo Leveling', power: 'Original Shadow' },

  { id: 'nr-naruto', name: 'Naruto Uzumaki', series: 'Naruto', power: 'Baryon Rasengan' },
  { id: 'nr-sasuke', name: 'Sasuke Uchiha', series: 'Naruto', power: 'Rinnegan Amenotejikara' },
  { id: 'nr-itachi', name: 'Itachi Uchiha', series: 'Naruto', power: 'Tsukuyomi Crow' },
  { id: 'nr-kakashi', name: 'Kakashi Hatake', series: 'Naruto', power: 'Kamui Raikiri' },
  { id: 'nr-madara', name: 'Madara Uchiha', series: 'Naruto', power: 'Susanoo Meteor' },
  { id: 'nr-minato', name: 'Minato Namikaze', series: 'Naruto', power: 'Flying Raijin Flash' },

  { id: 'bc-asta', name: 'Asta', series: 'Black Clover', power: 'Anti-Magic Black Divider' },
  { id: 'bc-yuno', name: 'Yuno', series: 'Black Clover', power: 'Spirit of Zephyr' },
  { id: 'bc-yami', name: 'Yami Sukehiro', series: 'Black Clover', power: 'Dimension Slash' },
  { id: 'bc-noelle', name: 'Noelle Silva', series: 'Black Clover', power: 'Valkyrie Sea Dragon' },
  { id: 'bc-julius', name: 'Julius Novachrono', series: 'Black Clover', power: 'Chrono Stasis' },
  { id: 'bc-mereoleona', name: 'Mereoleona', series: 'Black Clover', power: 'Calidus Brachium' },

  { id: 'jjk-gojo', name: 'Gojo Satoru', series: 'Jujutsu Kaisen', power: 'Unlimited Void' },
  { id: 'jjk-sukuna', name: 'Ryomen Sukuna', series: 'Jujutsu Kaisen', power: 'Malevolent Shrine' },
  { id: 'jjk-yuji', name: 'Yuji Itadori', series: 'Jujutsu Kaisen', power: 'Black Flash' },
  { id: 'jjk-megumi', name: 'Megumi Fushiguro', series: 'Jujutsu Kaisen', power: 'Chimera Shadow Garden' },
  { id: 'jjk-yuta', name: 'Yuta Okkotsu', series: 'Jujutsu Kaisen', power: 'Authentic Mutual Love' },
  { id: 'jjk-toji', name: 'Toji Fushiguro', series: 'Jujutsu Kaisen', power: 'Inverted Spear Strike' },

  { id: 'dn-light', name: 'Light Yagami', series: 'Death Note', power: 'Kira Judgement' },
  { id: 'dn-l', name: 'L Lawliet', series: 'Death Note', power: 'Deduction Focus' },
  { id: 'dn-ryuk', name: 'Ryuk', series: 'Death Note', power: 'Shinigami Eyes' },
  { id: 'dn-misa', name: 'Misa Amane', series: 'Death Note', power: 'Second Kira Pact' },
  { id: 'dn-near', name: 'Near', series: 'Death Note', power: 'SPK Checkmate' },
  { id: 'dn-mello', name: 'Mello', series: 'Death Note', power: 'Crimson Ambition' },

  { id: 'aot-eren', name: 'Eren Yeager', series: 'Attack on Titan', power: 'Founding Rumbling' },
  { id: 'aot-levi', name: 'Levi Ackerman', series: 'Attack on Titan', power: 'ODM Spin Slash' },
  { id: 'aot-mikasa', name: 'Mikasa Ackerman', series: 'Attack on Titan', power: 'Ackerman Blitz' },
  { id: 'aot-armin', name: 'Armin Arlert', series: 'Attack on Titan', power: 'Colossal Nuke' },
  { id: 'aot-erwin', name: 'Erwin Smith', series: 'Attack on Titan', power: 'Sasageyo Charge' },
  { id: 'aot-reiner', name: 'Reiner Braun', series: 'Attack on Titan', power: 'Armored Impact' },

  { id: 'op-luffy', name: 'Monkey D. Luffy', series: 'One Piece', power: 'Gear 5 Nika' },
  { id: 'op-zoro', name: 'Roronoa Zoro', series: 'One Piece', power: 'King of Hell Asura' },
  { id: 'op-sanji', name: 'Sanji', series: 'One Piece', power: 'Ifrit Jambe' },
  { id: 'op-law', name: 'Trafalgar Law', series: 'One Piece', power: 'Ope Ope Room' },
  { id: 'op-shanks', name: 'Shanks', series: 'One Piece', power: 'Divine Departure Haki' },
  { id: 'op-ace', name: 'Portgas D. Ace', series: 'One Piece', power: 'Flame Emperor' },

  { id: 'ds-tanjiro', name: 'Tanjiro Kamado', series: 'Demon Slayer', power: 'Hinokami Kagura' },
  { id: 'ds-nezuko', name: 'Nezuko Kamado', series: 'Demon Slayer', power: 'Exploding Blood' },
  { id: 'ds-zenitsu', name: 'Zenitsu Agatsuma', series: 'Demon Slayer', power: 'Thunderclap Godspeed' },
  { id: 'ds-rengoku', name: 'Kyojuro Rengoku', series: 'Demon Slayer', power: 'Ninth Form Rengoku' },
  { id: 'ds-giyu', name: 'Giyu Tomioka', series: 'Demon Slayer', power: 'Eleventh Form Dead Calm' },
  { id: 'ds-muzan', name: 'Muzan Kibutsuji', series: 'Demon Slayer', power: 'Biokinesis Eclipse' },
] as const;

type CharId = (typeof ANIME_CHARS)[number]['id'];

export type ScrollEffectId = `scroll-${CharId}`;
export type PopupEffectId = `popup-${CharId}`;
export type StyleEffectId = `style-${CharId}`;
export type FontStyleId = `font-${CharId}`;
export type MotionBackdropId = `motion-${CharId}`;

export const SCROLL_EFFECTS: EffectOption<ScrollEffectId>[] = ANIME_CHARS.map((c) => ({
  id: `scroll-${c.id}`,
  name: `${c.name} · ${c.power}`,
  description: `${c.series} scroll entrance`,
}));

export const POPUP_EFFECTS: EffectOption<PopupEffectId>[] = ANIME_CHARS.map((c) => ({
  id: `popup-${c.id}`,
  name: `${c.name} · ${c.power}`,
  description: `${c.series} modal transition`,
}));

export const STYLE_EFFECTS: EffectOption<StyleEffectId>[] = ANIME_CHARS.map((c) => ({
  id: `style-${c.id}`,
  name: `${c.name} · ${c.power}`,
  description: `${c.series} liquid-glass aura`,
}));

export interface FontStyleOption {
  id: FontStyleId;
  name: string;
  sample: string;
  display: string;
  body: string;
  mono: string;
}

const FONT_PRESETS = [
  { display: '"Oxanium", sans-serif', body: '"Space Grotesk", sans-serif', mono: '"JetBrains Mono", monospace', label: 'Oxanium + Space Grotesk' },
  { display: '"Bebas Neue", sans-serif', body: '"Inter", sans-serif', mono: '"Fira Code", monospace', label: 'Bebas Neue + Inter' },
  { display: '"Chakra Petch", sans-serif', body: '"Inter", sans-serif', mono: '"Fira Code", monospace', label: 'Chakra Petch + Inter' },
  { display: '"Cinzel", serif', body: '"DM Sans", sans-serif', mono: '"JetBrains Mono", monospace', label: 'Cinzel + DM Sans' },
  { display: '"Anton", sans-serif', body: '"Inter", sans-serif', mono: '"JetBrains Mono", monospace', label: 'Anton + Inter' },
  { display: '"Orbitron", sans-serif', body: '"Rajdhani", sans-serif', mono: '"Fira Code", monospace', label: 'Orbitron + Rajdhani' },
  { display: '"Syne", sans-serif', body: '"Inter", sans-serif', mono: '"JetBrains Mono", monospace', label: 'Syne + Inter' },
  { display: '"Bodoni Moda", serif', body: '"Inter", sans-serif', mono: '"IBM Plex Mono", monospace', label: 'Bodoni Moda + Inter' },
  { display: '"Righteous", sans-serif', body: '"DM Sans", sans-serif', mono: '"JetBrains Mono", monospace', label: 'Righteous + DM Sans' },
  { display: '"Cormorant Garamond", serif', body: '"Inter", sans-serif', mono: '"JetBrains Mono", monospace', label: 'Cormorant + Inter' },
  { display: '"Unbounded", sans-serif', body: '"Space Grotesk", sans-serif', mono: '"Fira Code", monospace', label: 'Unbounded + Space Grotesk' },
  { display: '"Oswald", sans-serif', body: '"Open Sans", sans-serif', mono: '"Space Mono", monospace', label: 'Oswald + Open Sans' },
];

export const FONT_STYLES: FontStyleOption[] = ANIME_CHARS.map((c, idx) => {
  const preset = FONT_PRESETS[idx % FONT_PRESETS.length];
  return {
    id: `font-${c.id}`,
    name: `${c.name} · ${c.series}`,
    sample: `${c.power} (${preset.label})`,
    display: preset.display,
    body: preset.body,
    mono: preset.mono,
  };
});

export const MOTION_BACKDROPS: EffectOption<MotionBackdropId>[] = ANIME_CHARS.map((c) => ({
  id: `motion-${c.id}`,
  name: `${c.name} · ${c.power}`,
  description: `${c.series} live canvas aura`,
}));

export const TOTAL_EFFECT_COUNT =
  SCROLL_EFFECTS.length + POPUP_EFFECTS.length + STYLE_EFFECTS.length;

export interface EffectsConfig {
  scrollEffect: ScrollEffectId;
  popupEffect: PopupEffectId;
  styleEffect: StyleEffectId;
  fontStyleId: FontStyleId | null;
  motionBackdrop: MotionBackdropId;
  scrollProgressBar: boolean;
  animationsEnabled: boolean;
}

export const DEFAULT_EFFECTS_CONFIG: EffectsConfig = {
  scrollEffect: 'scroll-sl-jinwoo',
  popupEffect: 'popup-sl-jinwoo',
  styleEffect: 'style-sl-jinwoo',
  fontStyleId: null,
  motionBackdrop: 'motion-sl-jinwoo',
  scrollProgressBar: true,
  animationsEnabled: true,
};
