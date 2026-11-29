#!/usr/bin/env node
// 🫖 Terapistle ya da Divan Odası'yla özel oturum. KENDİ terminalinde çalıştır:
//     node terapi.mjs [ofis klasörü]            → Molly (terapist)
//     node terapi.mjs [ofis klasörü] --divan    → Divan Odası (psikanalist)
// - Seçilen karakterle doğrudan, baş başa bir Claude oturumu açar (ana Claude ya da diğer agentlar araya girmez).
// - Konuşma arşive, toplantı raporlarına ve günlük denetim kaydına girmez; ofiste yalnızca
//   o karakterin "dinliyor" olduğu görünür, içerik görünmez.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const HOME = process.env.PAWS_PIXEL_HOME || path.join(os.homedir(), '.paws-in-control-pixel');
const ptr = (() => { try { return JSON.parse(fs.readFileSync(path.join(HOME, 'office.json'), 'utf8')); } catch { return null; } })();
const args = process.argv.slice(2);
const divan = args.includes('--divan');
const agent = divan ? 'psikanalist' : 'terapist';
const office = args.find((a) => !a.startsWith('--')) || ptr?.officeDir || path.join(os.homedir(), 'AgentOfis');
if (!fs.existsSync(path.join(office, '.claude', 'agents', `${agent}.md`))) {
  console.log(`Ofis klasörü bulunamadı ya da ${agent} yok: ${office}\nKullanım: node terapi.mjs <ofis klasörü> [--divan]`);
  process.exit(1);
}
const env = { ...process.env, AGENT_OFFICE_PRIVATE: '1', AGENT_OFFICE_PRIVATE_AGENT: agent, AGENT_OFFICE_ARCHIVE_OFF: '1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1' };
console.log(divan ? '🛋  Divan Odası\'na giriyorsun. Çıkmak için /exit.' : '🫖  Molly\'nin odasına giriyorsun. Çıkmak için /exit.');
const child = spawn(process.platform === 'win32' ? `claude --agent ${agent}` : 'claude', process.platform === 'win32' ? [] : ['--agent', agent], { cwd: office, env, stdio: 'inherit', shell: process.platform === 'win32' });
child.on('exit', (c) => process.exit(c ?? 0));
