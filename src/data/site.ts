// Everything you'd want to edit on the About, Contact, and Media screens lives here.
// Projects live in src/content/projects (one markdown file each).

export type ModelKind = 'gear' | 'logo' | 'info' | 'phone' | 'cartridge' | 'tv' | 'controller' | 'ipod' | 'books';

// Home menu (desktop): the 3D object that floats on the screen while each line is highlighted.
// Stand-in kinds: gear, phone, cartridge, tv. For your own, drop a .glb in public/models/ and set `file`.
export const menuModels: Record<'about' | 'projects' | 'media' | 'contact', { kind: ModelKind; file?: string; rotate?: [number, number, number]; tint?: string; textures?: string; sway?: boolean }> = {
  about: { kind: 'info', sway: true }, // sway = rock side to side and follow the pointer instead of spinning, so the "i" never shows backwards
  projects: { kind: 'cartridge', file: 'cd.fbx', rotate: [-70, 0, 0], textures: 'cd-textures' },
  // rotate = degrees [x, y, z] to turn a model that loads sideways or upside down. textures = a folder under public/models/ holding base.jpg, emissive.jpg, normal.jpg, orm.jpg for a model that came without textures.
  // (tint: '#rrggbb' is a plain-color fallback for the same case.)
  media: { kind: 'tv', file: 'crt.glb', rotate: [0, 0, 180], textures: 'crt' },
  contact: { kind: 'phone', file: 'old-phone-web.glb' },
};

// Projects screen: one entry per category. A project joins a category with `category: <key>` in its
// markdown file. `model` works like the home menu models. Colours drive that category's whole look
// (accent, accent2 and onAccent set the bars, glow and text; bg is the two-stop background field).
export const projectCategories: {
  key: string;
  label: string;
  accent: string;
  accent2: string;
  onAccent: string;
  bg: [string, string];
  theme: 'xbox' | 'ipod' | 'terminal'; // which look the screen takes on (see "Projects themes" in global.css)
  model: { kind: ModelKind; file?: string; rotate?: [number, number, number]; tint?: string; textures?: string; sway?: boolean };
}[] = [
  {
    key: 'games',
    label: 'Games',
    accent: '#b9d12a', // olive-lime: highlight bar, buttons
    accent2: '#46d836', // bright green: glow, mesh, outlines
    onAccent: '#0b2a07', // dark text on the highlight bar
    bg: ['#04200a', '#0b3a10'], // near-black green field
    theme: 'xbox',
    model: { kind: 'controller' }, // procedural stand-in; add `file: 'controller.glb'` to use a real model
  },
  {
    key: 'music',
    label: 'Music',
    accent: '#2f7de1', // blue highlight bar
    accent2: '#9aa3b2', // silver: glow, mesh, outlines
    onAccent: '#ffffff',
    bg: ['#f4f6f9', '#d5dae2'], // white to light silver
    theme: 'ipod',
    model: { kind: 'ipod', sway: true },
  },
  {
    key: 'study',
    label: 'Study',
    accent: '#ffb627', // amber highlight bar
    accent2: '#ff8a1f', // warm orange: glow, mesh, outlines
    onAccent: '#2a1400', // dark brown text on the highlight bar
    bg: ['#3a1a04', '#b5620f'], // warm desk-lamp field: deep brown to glowing amber
    theme: 'terminal',
    model: { kind: 'books' }, // procedural stand-in: a stack of textbooks
  },
];

export const site = {
  name: 'Austin Devereux Jr.',

  about: {
    headline: 'I build software, games, art, and music.',
    paragraphs: [
      "I'm a college student heading into IT, and I like building things end to end: software, AI products, automation, and the product decisions behind them.",
      'This site works like a factory floor. Everything starts as a concept. Once I am building it, it becomes a prototype, and when it is finished it becomes a product.',
      'Press Esc or the Home button to get back to the Home screen.',
    ],
    // The 3D object beside the About text. `kind` picks the built-in stand-in ('gear' or 'phone').
    // To use your own model, drop a .glb in public/models/ and set `file: 'yourmodel.glb'`.
    model: { kind: 'logo' as ModelKind, tag: 'Specimen 01', label: 'AD monogram', file: undefined as string | undefined },
  },

  contact: {
    intro: 'Want to talk, collaborate, or just say hi? Pick a channel.',
    // The messages button on the Wii Menu opens a popup with this address.
    email: 'adevereuxjr23@outlook.com',
    // Each link is one channel on the Wii Menu (12 slots, the rest stay empty).
    // `icon` is github, linkedin, youtube, instagram or mail; anything else shows just the name.
    // To give a new icon its own colours, add a `.wii-ch[data-icon='name']` rule near the end of global.css.
    links: [
      { label: 'Instagram', text: '@devxaustin', href: 'https://www.instagram.com/devxaustin/', icon: 'instagram' },
      { label: 'YouTube', text: '@devxaustin', href: 'https://www.youtube.com/@devxaustin', icon: 'youtube' },
      { label: 'GitHub', text: 'github.com/devxaustin', href: 'https://github.com/devxaustin', icon: 'github' },
      { label: 'LinkedIn', text: 'linkedin.com/in/austin-devereux-jr-0a05a52b7', href: 'https://www.linkedin.com/in/austin-devereux-jr-0a05a52b7', icon: 'linkedin' },
    ],
  },
};

// Media screen: each entry is one TV channel. `youtube` is the video ID, the part after
// "watch?v=" in a YouTube link. Order here is channel order.
export const channels = [
  { title: 'Interstellar / Docking Scene', youtube: 'v2H1s9gj5DA' },
  { title: 'A$AP Rocky / Been Around the World', youtube: 'ceS4deDMR5s' },
  { title: 'There Is No Tomorrow', youtube: 'elmJQTKLC6c' },
  { title: 'No Country for Old Men / The Coin Toss', youtube: 'ZY0DG8rUnCA' },
  { title: 'Breaking Bad / Jesse Burns the Money', youtube: 'Ij_2rQCZFtY' },
  { title: 'Dirty Harry / Ending Shootout', youtube: 'bka91o2d-g0' },
];
