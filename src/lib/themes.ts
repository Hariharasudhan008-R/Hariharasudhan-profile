export interface AnimeTheme {
  id: string;
  name: string;
  series: string;
  mode: 'dark' | 'light';
  canvas: string;
  surface: string;
  surfaceMuted: string;
  line: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  accent: string;
  accentContrast: string;
}

export const DEFAULT_THEMES: AnimeTheme[] = [];

export const ANIME_THEMES: AnimeTheme[] = [
  // Solo Leveling (6)
  { id: 'sl-jinwoo', name: 'Sung Jinwoo · Shadow Monarch', series: 'Solo Leveling', mode: 'dark', canvas: '#05060f', surface: '#0c0f22', surfaceMuted: '#141936', line: '#232c59', ink: '#f1f5ff', inkMuted: '#9db0e0', inkSubtle: '#687bb3', accent: '#6366f1', accentContrast: '#ffffff' },
  { id: 'sl-igris', name: 'Igris · Blood-Red Knight', series: 'Solo Leveling', mode: 'dark', canvas: '#0e0507', surface: '#1b0a0e', surfaceMuted: '#2a1017', line: '#471b26', ink: '#fff1f3', inkMuted: '#d9a3ad', inkSubtle: '#a36b76', accent: '#e11d48', accentContrast: '#ffffff' },
  { id: 'sl-beru', name: 'Beru · Ant King', series: 'Solo Leveling', mode: 'dark', canvas: '#050e0e', surface: '#0a1c1c', surfaceMuted: '#112c2c', line: '#1d4747', ink: '#ecfeff', inkMuted: '#94cfd1', inkSubtle: '#5c9799', accent: '#06b6d4', accentContrast: '#050e0e' },
  { id: 'sl-chahaein', name: 'Cha Hae-In · Dancer', series: 'Solo Leveling', mode: 'dark', canvas: '#0e0b05', surface: '#1a1509', surfaceMuted: '#29210e', line: '#453718', ink: '#fffbeb', inkMuted: '#d6c396', inkSubtle: '#9e8b5f', accent: '#f59e0b', accentContrast: '#0e0b05' },
  { id: 'sl-thomas', name: 'Thomas Andre · Goliath', series: 'Solo Leveling', mode: 'dark', canvas: '#0d0905', surface: '#1a120a', surfaceMuted: '#291c10', line: '#45301b', ink: '#fff7ed', inkMuted: '#d6b696', inkSubtle: '#9e7e5f', accent: '#ea580c', accentContrast: '#ffffff' },
  { id: 'sl-ashborn', name: 'Ashborn · Original Shadow', series: 'Solo Leveling', mode: 'dark', canvas: '#07050f', surface: '#100c22', surfaceMuted: '#1a1436', line: '#2d2359', ink: '#f5f3ff', inkMuted: '#b5a6e0', inkSubtle: '#7e6eb3', accent: '#8b5cf6', accentContrast: '#ffffff' },

  // Naruto (6)
  { id: 'naruto-sage', name: 'Naruto · Baryon Sage', series: 'Naruto', mode: 'dark', canvas: '#0f0805', surface: '#1c1009', surfaceMuted: '#2b190e', line: '#472a18', ink: '#fff7ed', inkMuted: '#dbb59c', inkSubtle: '#a37c63', accent: '#ff6b1a', accentContrast: '#0f0805' },
  { id: 'naruto-sasuke', name: 'Sasuke · Rinnegan', series: 'Naruto', mode: 'dark', canvas: '#080612', surface: '#110d24', surfaceMuted: '#1b1538', line: '#2f245e', ink: '#f5f3ff', inkMuted: '#b4a8de', inkSubtle: '#7e70b0', accent: '#7c3aed', accentContrast: '#ffffff' },
  { id: 'naruto-itachi', name: 'Itachi · Tsukuyomi', series: 'Naruto', mode: 'dark', canvas: '#0d0405', surface: '#19080a', surfaceMuted: '#260d10', line: '#42171c', ink: '#fff1f2', inkMuted: '#d69ea3', inkSubtle: '#9e656b', accent: '#dc2626', accentContrast: '#ffffff' },
  { id: 'naruto-kakashi', name: 'Kakashi · Kamui Raikiri', series: 'Naruto', mode: 'dark', canvas: '#050b12', surface: '#0b1624', surfaceMuted: '#122238', line: '#1e385c', ink: '#eff6ff', inkMuted: '#9db8de', inkSubtle: '#6682ad', accent: '#38bdf8', accentContrast: '#050b12' },
  { id: 'naruto-madara', name: 'Madara · Ten-Tails', series: 'Naruto', mode: 'dark', canvas: '#0c050d', surface: '#180a1a', surfaceMuted: '#261029', line: '#401b45', ink: '#fdf4ff', inkMuted: '#cf9ed4', inkSubtle: '#96659c', accent: '#c026d3', accentContrast: '#ffffff' },
  { id: 'naruto-minato', name: 'Minato · Yellow Flash', series: 'Naruto', mode: 'dark', canvas: '#0c0b05', surface: '#18160a', surfaceMuted: '#262310', line: '#403b1b', ink: '#fefce8', inkMuted: '#d4ce98', inkSubtle: '#9c965f', accent: '#eab308', accentContrast: '#0c0b05' },

  // Black Clover (6)
  { id: 'bc-asta', name: 'Asta · Anti-Magic Devil', series: 'Black Clover', mode: 'dark', canvas: '#080506', surface: '#130b0d', surfaceMuted: '#1f1215', line: '#382026', ink: '#fef2f2', inkMuted: '#cca3ab', inkSubtle: '#946b73', accent: '#e11d48', accentContrast: '#ffffff' },
  { id: 'bc-yuno', name: 'Yuno · Spirit Zephyr', series: 'Black Clover', mode: 'dark', canvas: '#04100b', surface: '#091f16', surfaceMuted: '#0f2e21', line: '#1a4a36', ink: '#ecfdf5', inkMuted: '#96d1b8', inkSubtle: '#5e9980', accent: '#10b981', accentContrast: '#04100b' },
  { id: 'bc-yami', name: 'Yami · Dark Cloaked Slash', series: 'Black Clover', mode: 'dark', canvas: '#06050c', surface: '#0e0b1a', surfaceMuted: '#17122b', line: '#29204a', ink: '#f5f3ff', inkMuted: '#b0a6d4', inkSubtle: '#796fa0', accent: '#6d28d9', accentContrast: '#ffffff' },
  { id: 'bc-noelle', name: 'Noelle · Valkyrie Dress', series: 'Black Clover', mode: 'dark', canvas: '#050c14', surface: '#0a1726', surfaceMuted: '#10243b', line: '#1c3c61', ink: '#f0f9ff', inkMuted: '#99c4e6', inkSubtle: '#618db3', accent: '#0ea5e9', accentContrast: '#ffffff' },
  { id: 'bc-julius', name: 'Julius · Time Chrono', series: 'Black Clover', mode: 'dark', canvas: '#060b12', surface: '#0d1624', surfaceMuted: '#142238', line: '#233a5e', ink: '#eff6ff', inkMuted: '#a2b9de', inkSubtle: '#6a83ab', accent: '#60a5fa', accentContrast: '#060b12' },
  { id: 'bc-mereoleona', name: 'Mereoleona · Calidus', series: 'Black Clover', mode: 'dark', canvas: '#120604', surface: '#210c08', surfaceMuted: '#33130d', line: '#542016', ink: '#fff1f0', inkMuted: '#deb0a8', inkSubtle: '#a8756c', accent: '#f97316', accentContrast: '#120604' },

  // Jujutsu Kaisen (6)
  { id: 'jjk-gojo', name: 'Gojo · Unlimited Void', series: 'Jujutsu Kaisen', mode: 'dark', canvas: '#050814', surface: '#0b1126', surfaceMuted: '#121b3b', line: '#203063', ink: '#eff6ff', inkMuted: '#a2b6e6', inkSubtle: '#6b81b5', accent: '#60a5fa', accentContrast: '#050814' },
  { id: 'jjk-sukuna', name: 'Sukuna · Malevolent Shrine', series: 'Jujutsu Kaisen', mode: 'dark', canvas: '#100406', surface: '#1d080c', surfaceMuted: '#2b0d13', line: '#4a1721', ink: '#fff1f2', inkMuted: '#db9ea8', inkSubtle: '#a3656f', accent: '#e11d48', accentContrast: '#ffffff' },
  { id: 'jjk-yuji', name: 'Yuji · Black Flash', series: 'Jujutsu Kaisen', mode: 'dark', canvas: '#0d0608', surface: '#1a0c10', surfaceMuted: '#291319', line: '#45202b', ink: '#fff1f5', inkMuted: '#d6a3b1', inkSubtle: '#9e6b79', accent: '#f43f5e', accentContrast: '#ffffff' },
  { id: 'jjk-megumi', name: 'Megumi · Chimera Shadow', series: 'Jujutsu Kaisen', mode: 'dark', canvas: '#05090e', surface: '#0b131c', surfaceMuted: '#121e2b', line: '#1f3347', ink: '#f0f9ff', inkMuted: '#99b8cf', inkSubtle: '#628299', accent: '#0284c7', accentContrast: '#ffffff' },
  { id: 'jjk-yuta', name: 'Yuta · Pure Love Rika', series: 'Jujutsu Kaisen', mode: 'dark', canvas: '#090612', surface: '#130c24', surfaceMuted: '#1e1438', line: '#33225e', ink: '#f5f3ff', inkMuted: '#b8a8de', inkSubtle: '#8270b0', accent: '#a855f7', accentContrast: '#ffffff' },
  { id: 'jjk-toji', name: 'Toji · Heavenly Restriction', series: 'Jujutsu Kaisen', mode: 'dark', canvas: '#080b0a', surface: '#111715', surfaceMuted: '#1b2421', line: '#2d3b36', ink: '#f1f5f3', inkMuted: '#a6b8b1', inkSubtle: '#70857d', accent: '#14b8a6', accentContrast: '#080b0a' },

  // Death Note (6)
  { id: 'dn-light', name: 'Light Yagami · Kira', series: 'Death Note', mode: 'dark', canvas: '#0b0706', surface: '#170e0c', surfaceMuted: '#241714', line: '#3d2722', ink: '#fdf6f4', inkMuted: '#cfb2ab', inkSubtle: '#967871', accent: '#b91c1c', accentContrast: '#ffffff' },
  { id: 'dn-l', name: 'L Lawliet · Midnight Ink', series: 'Death Note', mode: 'dark', canvas: '#07090f', surface: '#0f131f', surfaceMuted: '#171d2e', line: '#27314d', ink: '#f1f5ff', inkMuted: '#a1b0d4', inkSubtle: '#6b7aa3', accent: '#38bdf8', accentContrast: '#07090f' },
  { id: 'dn-ryuk', name: 'Ryuk · Shinigami Apple', series: 'Death Note', mode: 'dark', canvas: '#090609', surface: '#140c14', surfaceMuted: '#211421', line: '#382238', ink: '#fcf2fc', inkMuted: '#cc9ecc', inkSubtle: '#946594', accent: '#ef4444', accentContrast: '#ffffff' },
  { id: 'dn-misa', name: 'Misa Amane · Gothic Rose', series: 'Death Note', mode: 'dark', canvas: '#0e060b', surface: '#1c0c16', surfaceMuted: '#2b1322', line: '#472038', ink: '#fdf2f8', inkMuted: '#d6a3c0', inkSubtle: '#9e6b88', accent: '#ec4899', accentContrast: '#ffffff' },
  { id: 'dn-near', name: 'Near · Ivory Dice', series: 'Death Note', mode: 'dark', canvas: '#090a0d', surface: '#13151c', surfaceMuted: '#1e212b', line: '#323747', ink: '#f4f6fb', inkMuted: '#aeb5c7', inkSubtle: '#788096', accent: '#94a3b8', accentContrast: '#090a0d' },
  { id: 'dn-mello', name: 'Mello · Golden Cocoa', series: 'Death Note', mode: 'dark', canvas: '#0d0905', surface: '#1a120a', surfaceMuted: '#291c10', line: '#45301b', ink: '#fffbeb', inkMuted: '#d6bf96', inkSubtle: '#9e875e', accent: '#d97706', accentContrast: '#ffffff' },

  // Attack on Titan (6)
  { id: 'aot-eren', name: 'Eren · Founding Titan', series: 'Attack on Titan', mode: 'dark', canvas: '#0a0806', surface: '#14110c', surfaceMuted: '#211b14', line: '#382f22', ink: '#faf7f2', inkMuted: '#c7bca8', inkSubtle: '#8f8470', accent: '#c4a35a', accentContrast: '#0a0806' },
  { id: 'aot-levi', name: 'Levi · Wings of Freedom', series: 'Attack on Titan', mode: 'dark', canvas: '#060c09', surface: '#0c1712', surfaceMuted: '#13241c', line: '#213d30', ink: '#f0fdf6', inkMuted: '#99c9b1', inkSubtle: '#619179', accent: '#22c55e', accentContrast: '#060c09' },
  { id: 'aot-mikasa', name: 'Mikasa · Crimson Scarf', series: 'Attack on Titan', mode: 'dark', canvas: '#0d0607', surface: '#1a0c0e', surfaceMuted: '#291316', line: '#452025', ink: '#fff1f2', inkMuted: '#d4a3a9', inkSubtle: '#9e6b71', accent: '#e11d48', accentContrast: '#ffffff' },
  { id: 'aot-armin', name: 'Armin · Colossal Steam', series: 'Attack on Titan', mode: 'dark', canvas: '#070a0e', surface: '#0f151c', surfaceMuted: '#18212b', line: '#293847', ink: '#f0f7ff', inkMuted: '#a2b8cf', inkSubtle: '#6b8299', accent: '#38bdf8', accentContrast: '#070a0e' },
  { id: 'aot-erwin', name: 'Erwin · Commander Charge', series: 'Attack on Titan', mode: 'dark', canvas: '#0a0b07', surface: '#14160e', surfaceMuted: '#212417', line: '#383d27', ink: '#f7fae8', inkMuted: '#c2c99e', inkSubtle: '#8b9166', accent: '#84cc16', accentContrast: '#0a0b07' },
  { id: 'aot-reiner', name: 'Reiner · Armored Plate', series: 'Attack on Titan', mode: 'dark', canvas: '#0d0a07', surface: '#1a140e', surfaceMuted: '#292017', line: '#453627', ink: '#fdf8f3', inkMuted: '#cfc0b0', inkSubtle: '#968778', accent: '#f59e0b', accentContrast: '#0d0a07' },

  // One Piece (6)
  { id: 'op-luffy', name: 'Luffy · Gear 5 Sun God', series: 'One Piece', mode: 'dark', canvas: '#080a14', surface: '#101426', surfaceMuted: '#19203b', line: '#2b3663', ink: '#f8fafc', inkMuted: '#b8c4e0', inkSubtle: '#808eb3', accent: '#facc15', accentContrast: '#080a14' },
  { id: 'op-zoro', name: 'Zoro · King of Hell', series: 'One Piece', mode: 'dark', canvas: '#040e08', surface: '#081c10', surfaceMuted: '#0e2b19', line: '#18472a', ink: '#ecfdf5', inkMuted: '#94d1ab', inkSubtle: '#5c9973', accent: '#22c55e', accentContrast: '#040e08' },
  { id: 'op-sanji', name: 'Sanji · Ifrit Jambe', series: 'One Piece', mode: 'dark', canvas: '#060a14', surface: '#0c1426', surfaceMuted: '#13203b', line: '#213663', ink: '#eff6ff', inkMuted: '#a2b9e6', inkSubtle: '#6b83b3', accent: '#3b82f6', accentContrast: '#ffffff' },
  { id: 'op-law', name: 'Law · Ope Ope Room', series: 'One Piece', mode: 'dark', canvas: '#070c12', surface: '#0e1724', surfaceMuted: '#162438', line: '#263d5e', ink: '#f0f9ff', inkMuted: '#9ec0de', inkSubtle: '#6688ab', accent: '#06b6d4', accentContrast: '#070c12' },
  { id: 'op-shanks', name: 'Shanks · Red Hair Haki', series: 'One Piece', mode: 'dark', canvas: '#0f0507', surface: '#1c0a0e', surfaceMuted: '#2b1016', line: '#471b24', ink: '#fff1f2', inkMuted: '#d9a3ab', inkSubtle: '#a36b73', accent: '#dc2626', accentContrast: '#ffffff' },
  { id: 'op-ace', name: 'Ace · Mera Mera Flame', series: 'One Piece', mode: 'dark', canvas: '#120704', surface: '#210e08', surfaceMuted: '#33160d', line: '#542516', ink: '#fff7ed', inkMuted: '#deb59e', inkSubtle: '#a87d65', accent: '#f97316', accentContrast: '#120704' },

  // Demon Slayer (6)
  { id: 'ds-tanjiro', name: 'Tanjiro · Hinokami Kagura', series: 'Demon Slayer', mode: 'dark', canvas: '#060f0c', surface: '#0c1c17', surfaceMuted: '#132b23', line: '#20473a', ink: '#f1f7f5', inkMuted: '#9dd1be', inkSubtle: '#649986', accent: '#16c47f', accentContrast: '#060f0c' },
  { id: 'ds-nezuko', name: 'Nezuko · Blood Demon', series: 'Demon Slayer', mode: 'dark', canvas: '#10060c', surface: '#1e0c17', surfaceMuted: '#2e1323', line: '#4c203a', ink: '#fdf2f8', inkMuted: '#d9a3c2', inkSubtle: '#a36b8b', accent: '#f472b6', accentContrast: '#10060c' },
  { id: 'ds-zenitsu', name: 'Zenitsu · Thunderclap', series: 'Demon Slayer', mode: 'dark', canvas: '#0e0b04', surface: '#1c1608', surfaceMuted: '#2b220d', line: '#473916', ink: '#fefce8', inkMuted: '#d9cc96', inkSubtle: '#a3965e', accent: '#facc15', accentContrast: '#0e0b04' },
  { id: 'ds-rengoku', name: 'Rengoku · Flame Hashira', series: 'Demon Slayer', mode: 'dark', canvas: '#120604', surface: '#210c08', surfaceMuted: '#33130d', line: '#542016', ink: '#fff7ed', inkMuted: '#deb29e', inkSubtle: '#a87a65', accent: '#ef4444', accentContrast: '#ffffff' },
  { id: 'ds-giyu', name: 'Giyu · Dead Calm Water', series: 'Demon Slayer', mode: 'dark', canvas: '#050b12', surface: '#0b1624', surfaceMuted: '#122238', line: '#1e385c', ink: '#f0f9ff', inkMuted: '#9ec4e6', inkSubtle: '#668eb3', accent: '#0ea5e9', accentContrast: '#ffffff' },
  { id: 'ds-muzan', name: 'Muzan · Crimson Eclipse', series: 'Demon Slayer', mode: 'dark', canvas: '#0b0408', surface: '#170810', surfaceMuted: '#240d19', line: '#3d162a', ink: '#fff1f7', inkMuted: '#d19eb8', inkSubtle: '#99657f', accent: '#be123c', accentContrast: '#ffffff' },

  // Drive Palettes (10 from Google Drive 2new folder)
  { id: 'drv-ruby-velvet', name: 'Ruby Velvet', series: 'Drive Palettes', mode: 'dark', canvas: '#240A12', surface: '#4A1020', surfaceMuted: '#7A1F3D', line: '#4A3A40', ink: '#FFE5EA', inkMuted: '#D98A9B', inkSubtle: '#A83D5A', accent: '#A83D5A', accentContrast: '#ffffff' },
  { id: 'drv-cyber-abyss', name: 'Cyber Abyss', series: 'Drive Palettes', mode: 'dark', canvas: '#080F24', surface: '#102B55', surfaceMuted: '#164B9A', line: '#1E3F7A', ink: '#D9EEFF', inkMuted: '#72B9F5', inkSubtle: '#4E8CD1', accent: '#2879D0', accentContrast: '#ffffff' },
  { id: 'drv-toxic-fallout', name: 'Toxic Fallout', series: 'Drive Palettes', mode: 'dark', canvas: '#0F1F17', surface: '#263D20', surfaceMuted: '#4B681F', line: '#355427', ink: '#F1FFD5', inkMuted: '#C5E66B', inkSubtle: '#83A82D', accent: '#83A82D', accentContrast: '#0F1F17' },
  { id: 'drv-void-purple', name: 'Void Purple', series: 'Drive Palettes', mode: 'dark', canvas: '#160D24', surface: '#30164D', surfaceMuted: '#54258A', line: '#431D6E', ink: '#EBDDFA', inkMuted: '#B88BE8', inkSubtle: '#8246C6', accent: '#8246C6', accentContrast: '#ffffff' },
  { id: 'drv-solar-flare', name: 'Solar Flare', series: 'Drive Palettes', mode: 'dark', canvas: '#241000', surface: '#542300', surfaceMuted: '#914000', line: '#6E3200', ink: '#FFE7AE', inkMuted: '#FFB13B', inkSubtle: '#D16A08', accent: '#D16A08', accentContrast: '#ffffff' },
  { id: 'drv-neon-requiem', name: 'Neon Requiem', series: 'Drive Palettes', mode: 'dark', canvas: '#21091D', surface: '#50113E', surfaceMuted: '#8D1E68', line: '#691650', ink: '#FBE0F1', inkMuted: '#F18BCB', inkSubtle: '#D63B9B', accent: '#D63B9B', accentContrast: '#ffffff' },
  { id: 'drv-chrome-storm', name: 'Chrome Storm', series: 'Drive Palettes', mode: 'dark', canvas: '#101316', surface: '#282D32', surfaceMuted: '#505961', line: '#3B4249', ink: '#F1F4F6', inkMuted: '#C1CAD2', inkSubtle: '#858F99', accent: '#858F99', accentContrast: '#101316' },
  { id: 'drv-midnight-emerald', name: 'Midnight Emerald', series: 'Drive Palettes', mode: 'dark', canvas: '#071D16', surface: '#0E3B2E', surfaceMuted: '#174D38', line: '#1D5942', ink: '#D6F7E8', inkMuted: '#5EBE97', inkSubtle: '#2E7D5B', accent: '#2E7D5B', accentContrast: '#ffffff' },
  { id: 'drv-sunset-coral', name: 'Sunset Coral', series: 'Drive Palettes', mode: 'dark', canvas: '#351016', surface: '#A52E36', surfaceMuted: '#E25454', line: '#7A2026', ink: '#FFE5DE', inkMuted: '#FFB29D', inkSubtle: '#FF806A', accent: '#FF806A', accentContrast: '#351016' },
  { id: 'drv-arctic-ice', name: 'Arctic Ice', series: 'Drive Palettes', mode: 'dark', canvas: '#0B2A3D', surface: '#104E6F', surfaceMuted: '#1E7EA0', line: '#186387', ink: '#E6F8FF', inkMuted: '#A9E4F7', inkSubtle: '#4DB6D6', accent: '#4DB6D6', accentContrast: '#0B2A3D' },
];

export const CHARACTER_ANIME_THEMES: AnimeTheme[] = ANIME_THEMES;
export const ALL_THEMES: AnimeTheme[] = ANIME_THEMES;

export function getAnimeThemeById(id: string | null | undefined): AnimeTheme | undefined {
  if (!id) return undefined;
  return ALL_THEMES.find((t) => t.id === id);
}
