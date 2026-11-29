// Ofis pencereleri:
//  - Onay: bir agent aksiyon almak istediğinde iki toplama sorusu sorar. İkisi de doğruysa işlem yapılır;
//    yanlış cevap, ret ya da süre dolması → işlem yapılmaz, taslak olarak saklanır.
//  - Günaydın: dünden kalan işler (taslaklar, bekleyen işlemler).
//  - Gizli oda: şifre sorar; doğruysa kasadaki şifreli kayıtlar yalnızca bu pencerede açılır.
import { useEffect, useRef, useState } from 'react';
import { useOffice } from './store.js';
import { tr } from './i18n.js';
import { LEVELS, resolveAlarm, escalate } from './alarms.js';

const post = (url, body) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());
const today = () => new Date().toISOString().slice(0, 10);

function Approval() {
  const approvals = useOffice((s) => s.approvals);
  const removeApproval = useOffice((s) => s.removeApproval);
  const agents = useOffice((s) => s.agents);
  const a = approvals[0];
  const [step, setStep] = useState(0);
  const [q, setQ] = useState('');
  const [ans, setAns] = useState('');
  const [msg, setMsg] = useState('');
  const [left, setLeft] = useState(0);
  const input = useRef();
  useEffect(() => { if (a) { setStep(a.step ?? 0); setQ(a.question); setAns(''); setMsg(''); setTimeout(() => input.current?.focus(), 50); } }, [a?.id]); // eslint-disable-line
  useEffect(() => {
    if (!a) return;
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((a.expires - Date.now()) / 1000));
      setLeft(l);
      if (l <= 0) { removeApproval(a.id); }
    }, 500);
    return () => clearInterval(t);
  }, [a, removeApproval]);
  if (!a) return null;
  const who = agents[a.actor]?.name ?? (a.actor === 'manager' ? 'Claude' : a.actor);
  const send = async (body) => {
    try {
      const r = await post(`/approval/${a.id}/answer`, body);
      if (r.status === 'next') { setStep(1); setQ(r.question); setAns(''); setMsg(''); input.current?.focus(); }
      else if (r.status === 'approved') { setMsg(`✅ ${tr('Approved twice — the action will run.')}`); setTimeout(() => removeApproval(a.id), 1400); }
      else { setMsg(r.status === 'rejected' ? `🚫 ${tr('Rejected.')}` : `📝 ${tr('Not done — saved as a draft for tomorrow morning.')}`); setTimeout(() => removeApproval(a.id), 1800); }
    } catch { setMsg(tr('The office could not be reached.')); }
  };
  return (
    <div className="modal-veil">
      <div className="modal approval" role="dialog" aria-label={tr('Approval needed')}>
        <h2>✋ {tr('Approval needed')} <em>{left}s</em></h2>
        <p className="who"><b>{who}</b> {tr('wants to do this:')}</p>
        <pre className="what">{a.tool}{'\n'}{a.what}</pre>
        <div className="steps"><span className={step >= 0 ? 'on' : ''}>1</span><span className={step >= 1 ? 'on' : ''}>2</span></div>
        <form onSubmit={(e) => { e.preventDefault(); if (ans.trim()) send({ answer: ans.trim() }); }}>
          <label>{tr('Approval {n}/2 — solve:', { n: step + 1 })} <b className="q">{q} = ?</b></label>
          <input ref={input} value={ans} onChange={(e) => setAns(e.target.value.replace(/[^0-9-]/g, ''))} inputMode="numeric" autoComplete="off" aria-label={tr('Result')} />
          <div className="row">
            <button type="submit" className="primary" disabled={!ans.trim()}>{tr('Confirm')}</button>
            <button type="button" onClick={() => send({ action: 'draft' })}>📝 {tr('Keep as draft')}</button>
            <button type="button" className="danger" onClick={() => send({ action: 'reject' })}>{tr('Reject')}</button>
          </div>
        </form>
        {msg && <p className="msg">{msg}</p>}
      </div>
    </div>
  );
}

function Morning() {
  const [items, setItems] = useState(null);
  const mode = useOffice((s) => s.mode);
  useEffect(() => {
    let off = false;
    try { if (localStorage.getItem('agent-office-morning') === today()) return; } catch {}
    fetch('/pending').then((r) => r.json()).then((j) => {
      if (off) return;
      const old = (j.items || []).filter((it) => String(it.tarih || '').slice(0, 10) < today());
      if (old.length) setItems(old);
    }).catch(() => {});
    return () => { off = true; };
  }, [mode]);
  if (!items) return null;
  const close = () => { try { localStorage.setItem('agent-office-morning', today()); } catch {} setItems(null); };
  const icon = (t) => ({ eposta: '✉️', islem: '⚙️', gorev: '📋' }[t] ?? '📝');
  return (
    <div className="modal-veil soft">
      <div className="modal morning">
        <h2>☀️ {tr('Good morning! Left over from yesterday')}</h2>
        <ul>
          {items.slice(0, 12).map((it, i) => (
            <li key={i}><span>{icon(it.tur)}</span><b>{it.baslik}</b><em>{it.tarih} · {it.file}</em></li>
          ))}
        </ul>
        {items.length > 12 && <p className="more">+{items.length - 12}</p>}
        <p className="hint">{tr('Ask the secretary in Claude: "show yesterday\'s drafts".')}</p>
        <button className="primary" onClick={close}>{tr('Got it')}</button>
      </div>
    </div>
  );
}

function Secret() {
  const prompt = useOffice((s) => s.secretPrompt);
  const open = useOffice((s) => s.secretOpen);
  const entries = useOffice((s) => s.secretEntries);
  const setPrompt = useOffice((s) => s.setSecretPrompt);
  const setOpen = useOffice((s) => s.setSecretOpen);
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');
  const [sel, setSel] = useState(0);
  if (!prompt && !open) return null;
  const lock = () => { setOpen(false); setPrompt(false); setPw(''); setMsg(''); setSel(0); };
  const unlock = async (e) => {
    e.preventDefault();
    try {
      const r = await post('/vault/open', { password: pw });
      setPw('');
      if (r.ok) { setOpen(true, r.entries || []); setMsg(''); }
      else setMsg(r.error === 'not-configured' ? tr('The vault has no password yet. In your own terminal run: kasa kur') : r.error === 'locked' ? tr('Too many attempts. Wait a few minutes.') : tr('Wrong password.'));
    } catch { setMsg(tr('The office could not be reached.')); }
  };
  return (
    <div className="modal-veil dark">
      <div className={`modal secret ${open ? 'wide' : ''}`}>
        {!open ? (
          <form onSubmit={unlock}>
            <h2>🔒 {tr('The basement')}</h2>
            <p>{tr('This door opens only with your password. The password never leaves this computer.')}</p>
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus autoComplete="off" aria-label={tr('Password')} />
            <div className="row">
              <button type="submit" className="primary" disabled={!pw}>{tr('Open')}</button>
              <button type="button" onClick={lock}>{tr('Close')}</button>
            </div>
            {msg && <p className="msg">{msg}</p>}
          </form>
        ) : (
          <div>
            <h2>🕯 {tr('The basement')} <em>{(entries || []).length}</em></h2>
            {!entries?.length ? <p>{tr('Nothing here yet.')}</p> : (
              <div className="vault">
                <ul>{entries.map((e, i) => <li key={e.name} className={sel === i ? 'on' : ''} onClick={() => setSel(i)}>{e.date}</li>)}</ul>
                <pre>{entries[sel]?.text}</pre>
              </div>
            )}
            <div className="row"><button className="primary" onClick={lock}>🔒 {tr('Lock')}</button></div>
          </div>
        )}
      </div>
    </div>
  );
}

// Alarm şeridi: en yüksek alarmı, toplanan ekibi ve yükselmeye kalan süreyi gösterir.
function AlarmBar() {
  const alarm = useOffice((s) => s.alarm);
  const count = useOffice((s) => s.alarms.length);
  const agents = useOffice((s) => s.agents);
  const [, tick] = useState(0);
  const [msg, setMsg] = useState('');
  useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(t); }, []);
  if (!alarm) return null;
  const lv = LEVELS[alarm.level] ?? LEVELS[1];
  const left = alarm.escalateAt ? Math.max(0, Math.round((alarm.escalateAt - Date.now()) / 1000)) : null;
  const names = (alarm.team ?? []).map((id) => agents[id]?.name).filter(Boolean);
  const resolve = async () => {
    if (alarm.demo) { resolveAlarm(alarm.id); return; }
    try {
      const r = await post(`./alarm/${alarm.id}/resolve`, {});
      if (r.ok) resolveAlarm(alarm.id); else setMsg(r.error || tr('Could not save'));
    } catch { setMsg(tr('Could not reach the office server')); }
  };
  return (
    <div className={`alarm-bar lv${alarm.level}`} role="alert" style={{ '--al': lv.color }}>
      <b>{lv.icon} {lv.name} alarm</b>
      <span className="t">{alarm.title}{alarm.cat ? ` 🐈` : ''}</span>
      {names.length > 0 && <span className="who">{tr('Gathered')}: {names.slice(0, 6).join(', ')}{names.length > 6 ? ` +${names.length - 6}` : ''}</span>}
      {left !== null && alarm.level < 3 && <span className="esc">{tr('Escalates in')} {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}
      {count > 1 && <span className="esc">+{count - 1}</span>}
      {alarm.demo && alarm.level < 3 && <button onClick={() => escalate(alarm.id)}>{tr('Escalate now')}</button>}
      <button className="primary" onClick={resolve}>✓ {tr('Resolved')}</button>
      {msg && <span className="esc">{msg}</span>}
    </div>
  );
}

// ✉️ Pam — posta izni (katman 13): adres + kapsam; yerel, yalnızca okuma, şifre/token yok
function MailConsent() {
  const open = useOffice((s) => s.mailPrompt);
  const setOpen = useOffice((s) => s.setMailPrompt);
  const [addr, setAddr] = useState('');
  const [once, setOnce] = useState(false);
  const [msg, setMsg] = useState('');
  const [st, setSt] = useState({ active: false });
  const refresh = () => fetch('/mail/status').then((r) => r.json()).then(setSt).catch(() => {});
  useEffect(() => { if (open) { setMsg(''); refresh(); } }, [open]);
  if (!open) return null;
  const close = () => { setOpen(false); setAddr(''); setMsg(''); };
  const give = async (e) => {
    e.preventDefault();
    try {
      const r = await post('/mail/consent', { address: addr.trim(), allow: true, once, minutes: 30 });
      if (r.ok) { setSt(r); setMsg(`✅ ${tr('Permission given. Now run /pam-posta in Claude Code.')}`); }
      else setMsg(r.error === 'bad-address' ? tr('That does not look like an email address.') : tr('Not allowed from here.'));
    } catch { setMsg(tr('The office could not be reached.')); }
  };
  const take = async () => { try { await post('/mail/revoke', {}); await refresh(); setMsg(`🚫 ${tr('Permission withdrawn.')}`); } catch { setMsg(tr('The office could not be reached.')); } };
  return (
    <div className="modal-veil">
      <div className="modal" role="dialog" aria-label={tr('Pam — mail permission')}>
        <form onSubmit={give}>
          <h2>✉️ {tr('Pam — mail permission')}</h2>
          <p>{tr('Pam may read this inbox, read-only, for 30 minutes. She only writes drafts; sending always needs your double approval. No password or token is stored.')}</p>
          <input type="email" value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="you@example.com" autoFocus autoComplete="off" aria-label={tr('Email address')} />
          <label><input type="checkbox" checked={once} onChange={(e) => setOnce(e.target.checked)} /> {tr('One-time (a single read)')}</label>
          {st.active && <p className="msg">{tr('Active')}: {st.address} · {st.callsLeft} {tr('reads left')}</p>}
          <div className="row">
            <button type="submit" className="primary" disabled={!addr.trim()}>{tr('Allow')}</button>
            {st.active && <button type="button" className="danger" onClick={take}>{tr('Withdraw')}</button>}
            <button type="button" onClick={close}>{tr('Close')}</button>
          </div>
          {msg && <p className="msg">{msg}</p>}
          <p className="hint"><code>/pam-posta</code></p>
        </form>
      </div>
    </div>
  );
}

export default function Modals() {
  return (<><AlarmBar /><Morning /><Approval /><Secret /><MailConsent /></>);
}
