// Stubs the few browser globals the carried logic touches, so it runs under plain Node.
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
  clear: () => mem.clear(),
};
const define = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
define('navigator', { language: 'en', languages: ['en'], userAgent: 'node' });
define('location', { origin: 'http://localhost:4797', protocol: 'http:', host: 'localhost:4797', hostname: 'localhost', search: '', hash: '' });
define('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
