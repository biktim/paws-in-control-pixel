// Each role gets a person: a first name and a look. v3.3: outfit/top/shirt/hat/prop alanları
// karaktere esinlenen ama kostüm olmayan genel giysiler verir (Person.jsx → Outfit).
// Each role gets a person: a first name and a look. Fixed for common roles, hashed for the rest,
// so the same project always shows the same people.
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const SKIN = { fair: '#f6cfae', light: '#ecbd96', tan: '#d6a07a', olive: '#c8956b', brown: '#a56d4a', deep: '#7a4b33' };
const HAIR = { black: '#1d1a1a', dark: '#3a2a20', brown: '#6b4a32', auburn: '#8e4a2c', blond: '#d8b46a', gray: '#9a9aa0' };

const FIXED = {
  manager: { name: 'John Wick', skin: SKIN.light, hair: HAIR.dark, style: 'short', pants: '#1b1d22', shoes: '#0b0b0c', outfit: 'suit', top: '#15171c', shirt: '#1b1d22', tieColor: '#0b0b0c' },
  cumhurbaskani: { name: 'Atatürk', skin: SKIN.fair, hair: HAIR.gray, style: 'side', pants: '#252a33', shoes: '#0b0b0c', outfit: 'suit', top: '#2b2f3a', shirt: '#f4f4f4', tieColor: '#1f2937' },
  psikanalist: { name: 'Sigmund Freud', skin: SKIN.fair, hair: HAIR.gray, style: 'short', beard: true, glasses: true, pants: '#3a3128', shoes: '#2a1f17', outfit: 'suit', top: '#4a3b2c', shirt: '#f4efe6', tieColor: '#2a1f17', prop: 'notebook' },
  // Paws in Control ekibi
  proje: { name: 'Leslie Knope', skin: SKIN.light, hair: HAIR.brown, style: 'ponytail', pants: '#353c52', shoes: '#f2f2f2', outfit: 'blazer', top: '#2563eb', shirt: '#f8fafc', prop: 'clipboard' },
  avukat: { name: 'Harvey Specter', skin: SKIN.fair, hair: HAIR.dark, style: 'side', pants: '#24272e', shoes: '#1c1c20', outfit: 'suit', top: '#1e293b', shirt: '#f8fafc', tieColor: '#7f1d1d', prop: 'briefcase' },
  muhasebe: { name: 'Oscar Martinez', skin: SKIN.olive, hair: HAIR.black, style: 'side', glasses: true, beard: true, pants: '#2f3542', shoes: '#1c1c20', outfit: 'vest', top: '#475569', shirt: '#e0f2fe', prop: 'book' },
  ik: { name: 'Toby Flenderson', skin: SKIN.tan, hair: HAIR.brown, style: 'short', pants: '#3a3346', shoes: '#efe7f2', outfit: 'cardigan', top: '#a8a29e', shirt: '#e2e8f0', prop: 'notebook' },
  'sosyal-medya': { name: 'Kelly Kapoor', skin: SKIN.light, hair: HAIR.blond, style: 'ponytail', pants: '#3b3f46', shoes: '#f2f2f2', outfit: 'dress', top: '#ec4899', prop: 'phone' },
  sanatci: { name: 'Salvador Dalí', skin: SKIN.tan, hair: HAIR.black, style: 'side', mustache: true, pants: '#3c4436', shoes: '#f2f2f2', outfit: 'smock', top: '#f5efe0', hat: 'beret', hatColor: '#7f1d1d', prop: 'brush' },
  it: { name: 'Gilfoyle', skin: SKIN.light, hair: HAIR.black, style: 'side', beard: true, pants: '#111214', shoes: '#0b0b0c', outfit: 'jacket', top: '#111113', shirt: '#3f3f46', prop: 'mug' },
  'junior-it': { name: 'Dinesh', skin: SKIN.fair, hair: HAIR.brown, style: 'short', pants: '#34405a', shoes: '#f2f2f2', outfit: 'polo', top: '#0ea5e9', prop: 'laptop' },
  holmes: { name: 'Sherlock Holmes', skin: SKIN.fair, hair: HAIR.dark, style: 'side', pants: '#2b2d33', shoes: '#1c1c20', outfit: 'coat', top: '#4b4a44', shirt: '#f1f5f9', tieColor: '#7f1d1d', prop: 'magnifier' },
  house: { name: 'Dr. House', skin: SKIN.light, hair: HAIR.brown, style: 'short', beard: true, pants: '#2b2f3a', shoes: '#1c1c20', outfit: 'jacket', top: '#27303f', shirt: '#7aa2c7', prop: 'mug' },
  strange: { name: 'Doctor Strange', skin: SKIN.fair, hair: HAIR.black, style: 'side', beard: true, pants: '#1e293b', shoes: '#1c1c20', outfit: 'coat', top: '#1e3a8a', shirt: '#0f766e', prop: 'book' },
  beane: { name: 'Billy Beane', skin: SKIN.light, hair: HAIR.gray, style: 'short', pants: '#3a3f4b', shoes: '#efe7dc', outfit: 'polo', top: '#166534', shirt: '#f8fafc', prop: 'clipboard' },
  guvenlik: { name: 'The Watcher', skin: SKIN.olive, hair: HAIR.black, style: 'buzz', beard: true, pants: '#1f2329', shoes: '#1c1c20', outfit: 'coat', top: '#334155', shirt: '#1e293b', prop: 'tablet' },
  kapi: { name: 'Dwight Schrute', skin: SKIN.brown, hair: HAIR.black, style: 'buzz', pants: '#1f2329', shoes: '#1c1c20', outfit: 'shirtTie', top: '#bfdbfe', tieColor: '#1e3a8a', glasses: true, prop: 'walkie' },
  kripto: { name: 'Gordon Gekko', skin: SKIN.light, hair: HAIR.blond, style: 'curly', pants: '#2c2f38', shoes: '#f2f2f2', outfit: 'suit', top: '#334155', shirt: '#dbeafe', tieColor: '#ca8a04', prop: 'phone' },
  terapist: { name: 'Molly Weasley', skin: SKIN.light, hair: HAIR.gray, style: 'bun', glasses: true, pants: '#7a4b5a', shoes: '#3a2a20', outfit: 'cardigan', top: '#9f1239', shirt: '#fde68a', prop: 'mug' },
  gamer: { name: 'Scott Pilgrim', skin: SKIN.tan, hair: HAIR.black, style: 'curly', pants: '#1f1d2b', shoes: '#f2f2f2', outfit: 'tee', top: '#dc2626', prop: 'controller' },
  bahcivan: { name: 'Samwise Gamgee', skin: SKIN.tan, hair: HAIR.gray, style: 'short', beard: true, pants: '#4b5320', shoes: '#3a2a20', outfit: 'apron', top: '#e7d8b8', apron: '#3f6212', hat: 'straw', prop: 'trowel' },
  egitmen: { name: 'Ms. Frizzle', skin: SKIN.fair, hair: HAIR.brown, style: 'bun', glasses: true, pants: '#1e3a5f', shoes: '#e9e4dc', outfit: 'dress', top: '#7c3aed', pattern: 'planets', prop: 'pointer' },
  sekreter: { name: 'Pam Beesly', skin: SKIN.olive, hair: HAIR.dark, style: 'long', pants: '#3a3346', shoes: '#1c1c20', outfit: 'cardigan', top: '#f9a8d4', shirt: '#ffffff', headset: true },
  batman: { name: 'Batman', skin: SKIN.light, hair: HAIR.black, style: 'short', pants: '#16181d', shoes: '#0b0b0c', outfit: 'turtleneck', top: '#111318' },
  denetim: { name: 'Lucius Fox', skin: SKIN.deep, hair: HAIR.gray, style: 'buzz', glasses: true, beard: true, pants: '#2b3040', shoes: '#1c1c20', outfit: 'suit', top: '#475569', shirt: '#f8fafc', tieColor: '#0f766e', prop: 'tablet' },
  'huzur-muhafizi': { name: 'Mr. Robot', skin: SKIN.light, hair: HAIR.black, style: 'short', pants: '#111214', shoes: '#0b0b0c', outfit: 'hoodie', top: '#1c1c1f' },
  yenileyici: { name: 'Buddha', skin: SKIN.tan, hair: HAIR.black, style: 'buzz', pants: '#c2410c', shoes: '#7c5a3a', outfit: 'robe', top: '#ea7a1c', sash: '#c2410c', mala: true },
  arge: { name: 'Rick Sanchez', skin: SKIN.fair, hair: HAIR.gray, style: 'side', pants: '#5b6170', shoes: '#3a2a20', outfit: 'labcoat', top: '#f8fafc', shirt: '#9ca3af', prop: 'flask' },
  'arge-yardimci': { name: 'Morty Smith', skin: SKIN.fair, hair: HAIR.brown, style: 'short', pants: '#2f4a7a', shoes: '#f2f2f2', outfit: 'tee', top: '#0d9488', backpack: '#f59e0b' },
  moral: { name: 'Ted Lasso', skin: SKIN.fair, hair: HAIR.brown, style: 'side', pants: '#1e3a8a', shoes: '#f2f2f2', outfit: 'coach', top: '#1e3a8a', hat: 'visor', hatColor: '#1e3a8a', whistle: true },
  parti: { name: 'Randy Marsh', skin: SKIN.light, hair: HAIR.dark, style: 'short', glasses: true, pants: '#4b5563', shoes: '#1c1c20', outfit: 'hawaiian', top: '#f97316', prop: 'horn' },
  joker: { name: 'Joker', skin: SKIN.fair, hair: HAIR.brown, style: 'curly', pants: '#3b2f4a', shoes: '#e9e4dc', outfit: 'patchwork', top: '#7c3aed', prop: 'card' },
  arsivci: { name: 'Rupert Giles', skin: SKIN.fair, hair: HAIR.gray, style: 'side', glasses: true, beard: true, pants: '#40392f', shoes: '#3a2a20', outfit: 'tweed', top: '#7c5a3a', shirt: '#f1f5f9', tieColor: '#14532d', prop: 'book' },
  backend: { name: 'Emma', skin: SKIN.fair, hair: HAIR.auburn, style: 'long', pants: '#34405a', shoes: '#f2f2f2' },
  frontend: { name: 'Jake', skin: SKIN.tan, hair: HAIR.black, style: 'curly', pants: '#3b3f46', shoes: '#f2f2f2' },
  qa: { name: 'Olivia', skin: SKIN.brown, hair: HAIR.black, style: 'bun', glasses: true, pants: '#2f3542', shoes: '#e9e4dc' },
  devops: { name: 'Ryan', skin: SKIN.light, hair: HAIR.blond, style: 'short', beard: true, pants: '#3c4436', shoes: '#2a2a2e' },
  mobile: { name: 'Ava', skin: SKIN.olive, hair: HAIR.brown, style: 'ponytail', pants: '#353c52', shoes: '#f2f2f2' },
  data: { name: 'Ethan', skin: SKIN.deep, hair: HAIR.black, style: 'buzz', glasses: true, pants: '#2c2f38', shoes: '#f2f2f2' },
  design: { name: 'Sophia', skin: SKIN.fair, hair: HAIR.blond, style: 'long', pants: '#3a3346', shoes: '#efe7f2' },
  security: { name: 'Noah', skin: SKIN.tan, hair: HAIR.dark, style: 'side', pants: '#24272e', shoes: '#1c1c20' },
  docs: { name: 'Grace', skin: SKIN.light, hair: HAIR.brown, style: 'bun', glasses: true, pants: '#40392f', shoes: '#e9e4dc' },
};
const POOL = [
  { name: 'Mert', skin: SKIN.light, hair: HAIR.brown, style: 'short' },
  { name: 'Zeynep', skin: SKIN.tan, hair: HAIR.dark, style: 'ponytail' },
  { name: 'Okan', skin: SKIN.brown, hair: HAIR.black, style: 'buzz', beard: true },
  { name: 'Elif', skin: SKIN.fair, hair: HAIR.auburn, style: 'bun' },
  { name: 'Hakan', skin: SKIN.olive, hair: HAIR.dark, style: 'side', glasses: true },
  { name: 'Defne', skin: SKIN.deep, hair: HAIR.black, style: 'curly' },
  { name: 'Barış', skin: SKIN.light, hair: HAIR.blond, style: 'short' },
  { name: 'Melis', skin: SKIN.light, hair: HAIR.brown, style: 'long', glasses: true },
  { name: 'Tolga', skin: SKIN.tan, hair: HAIR.brown, style: 'curly', beard: true },
  { name: 'Naz', skin: SKIN.olive, hair: HAIR.black, style: 'long' },
];
const PANTS = ['#2f3542', '#34405a', '#3b3f46', '#3c4436', '#2b2f3a'];

export function crewFor(id) {
  const key = String(id).toLowerCase();
  const base = FIXED[key] ?? Object.entries(FIXED).find(([k]) => key.includes(k))?.[1];
  if (base && !FIXED[key] && key !== 'manager') {
    // "backend-api" style ids: same look family, but a different person
    const p = POOL[hash(key) % POOL.length];
    return { pants: PANTS[hash(key) % PANTS.length], shoes: '#f2f2f2', ...p };
  }
  if (base) return base;
  const h = hash(key);
  return { pants: PANTS[(h >> 4) % PANTS.length], shoes: '#f2f2f2', ...POOL[h % POOL.length] };
}

// Kişi adı (ör. "Selin"); rol adı oda tabelasında ve etikette kalır.
export const personName = (id) => crewFor(id).name;
