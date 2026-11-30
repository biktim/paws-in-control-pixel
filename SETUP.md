# 🐾 Paws in Control — Setup and Use (v1.0.0)

> English translation of [`SETUP.tr.md`](SETUP.tr.md). File, folder and command names are kept exactly as they are in the project (Turkish).

A Turkish-first 2D pixel-art agent office for Claude Code that **runs only on your own computer**.

> **Pixel edition (v1.0.0).** The 2D pixel-art sibling of Paws in Control: the same cast, the same thirteen security layers, the same office rules. The only difference is that it is drawn as 2D pixel art, so it is much lighter on your computer (at most 4 frames a second when idle, 12 when busy).
> It can be installed **side by side** with the original (3D) plugin: its own port `4797`, its own folder `~/.paws-in-control-pixel`, its own environment variables `PAWS_PIXEL_PORT` and `PAWS_PIXEL_HOME`. In one office folder, run only one of the two plugins **at a time**.
It is an adaptation built on [GENERAL009/Agent-Office](https://github.com/GENERAL009/Agent-Office) (MIT), reworked from the ground up for security.

## What's in the package?

| Folder | What it's for |
| --- | --- |
| `plugin/` | The Claude Code plugin: local server, door guard, approval system, encrypted vault, archive, pre-built pixel interface |
| `office-template/` | Your office folder: 32 character agents (+ the main Claude), settings, `CLAUDE.md`, `ANAYASA.md` (the Peace Constitution), `ArGe/`, `araclar/` (therapy, divan, secret room, vault), `zamanlayici/` (crypto, weekly meeting) |
| `app/` | Source code of the pixel interface (if you want to inspect or rebuild it) |
| `EXAMPLES.tr.md` · `EXAMPLES.md` | 10 scenarios with real output (Turkish and English) |
| `README.md` · `README.tr.md` · `SECURITY.md` · `docs/` | Introduction for GitHub, security notes and the guide site |

**Requirements:** Claude Code and Node.js 18 or newer. Setup downloads no packages from the internet.

---

*This project is dedicated to my cats Voon, Batman and Maya.* 🐾

## Setup (Windows · PowerShell)

> Same steps on macOS / Linux; the paths become `~/AgentOfisPaket` and `~/AgentOfis`, and the scripts are `.sh` instead of `.ps1`.

**1. Unpack the package.** Extract the zip into your user folder (`C:\Users\<you>`). It contains a folder called `AgentOfisPaket`.

**2. Create the office folder.** (If you like, write your name in the `owner` field of `.agent-office.json` afterwards; it appears in the approval messages.)
```powershell
Copy-Item -Recurse "$HOME\AgentOfisPaket\office-template" "$HOME\AgentOfis"
```
(The `.claude` folder and `.agent-office.json` are hidden files; this command copies them too.)

**3. Install the plugin locally.** It connects to no store; the files are read straight from this folder.
```powershell
claude plugin marketplace add "$HOME\AgentOfisPaket"
claude plugin install paws-in-control-pixel@paws-in-control-pixel
```

**4. (Recommended) Turn off Claude Code's extra traffic everywhere.** Add this to `C:\Users\<you>\.claude\settings.json` (if the file exists, merge the `env` section):
```json
{
  "env": {
    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1",
    "DISABLE_TELEMETRY": "1",
    "DISABLE_ERROR_REPORTING": "1"
  }
}
```
This setting also turns off automatic updates; when you want to update Claude Code, run `claude update` by hand.

**5. Set the vault password for the secret room** (once, in **your own** PowerShell window; don't have Claude type it):
```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\AgentOfis\araclar\kasa.ps1" kur
```
The password is at least 6 characters. **If you forget it, the records in the secret room cannot be opened**; there is no recovery.

**6. Open the office.**
```powershell
cd $HOME\AgentOfis
claude
```
If Claude Code asks whether you trust the folder, confirm, then type: `/paws-in-control-pixel:office`
The office opens in your browser. Switch to **Live** in the right panel.

**7. Examples for your first tasks:**
- "Have the secretary look at the emails in the `Sekreter/gelen` folder."
- "Have the crypto agent prepare today's market summary."
- "Have Ms. Frizzle make a 4-week plan for the forensics course."
- "Ask Sam why the leaves of the lemon tree on the balcony are turning yellow."
- "Ask the archivist what we talked about regarding the crypto bot last week."

---

## What's in the office?

Seen from above, the office is a near-circular **mandala** with a **yin-yang** inside. In the middle is the yin-yang garden, just north of it the library
(archive hall), south of it the new-generation canteen; around them everyone's own room, and a tip on each of the four sides: the **Office of the President** (*Makam Odası*) in the north,
the **crisis room** in the west, the **Portal** that opens onto adventure in the east, and the entrance hall in the south. In the southwest there is a **balcony** with indoor and outdoor areas.
**The west half is Batman's** (night, order, security), **the east half is Joker's** (day, chaos, joy); the corridor floors also draw a giant
yin-yang. The office is always seen from above; click a room to zoom in on it, and the **🗺 Overview** button takes you back.

Around the yin-yang garden runs a hedge ring. Each room's floor and furniture are coloured for its owner's job; furniture is plain coloured blocks in this edition, and the characters are small pixel figures dressed for their jobs (none of it is a costume; these are general clothes inspired by the characters). The office's three cats and two dogs wander around. The pixel garden does not have the 640 trees of the 3D edition.

| Row | Rooms (west to east) |
| --- | --- |
| north tip | 🇹🇷 **Office of the President** (Mustafa Kemal Atatürk, president) |
| 1 | *Skill wanted* · Project (Leslie Knope) · **Manager** (John Wick, with Max and Duke beside him) · HR (Toby Flenderson) · *Skill wanted* |
| 2 | 🖥 **Server Room** (Mr. Robot) · Legal (Harvey Specter) · 📜 **Library** (Rupert Giles) · Social Media (Kelly Kapoor) · 🪷 **Enlightenment Room** (Buddha) |
| 3 | Junior IT (Dinesh) · Head of IT (Gilfoyle) · ☯ **Garden** · Atelier (Salvador Dalí) · Game Room (Scott Pilgrim) |
| 4 | **Crisis room** (west tip) · 🔗 **Audit Room** (Lucius Fox) · Security Center (**Batman**) · ☯ **Garden** · Cat Corner (**Joker**) · 🔧 **Garage / Portal** (Rick Sanchez) · 🌀 **Garage / Portal** (Morty Smith, east tip) |
| 5 | Accounting (Oscar Martinez) · Rear Security (The Watcher) · ☯ **Garden** · Greenhouse (Samwise Gamgee) · Classroom (Ms. Frizzle) |
| 6 | *Skill wanted* · Crypto (Gordon Gekko) · ☕ **Canteen** · Therapy (Molly Weasley) · 🎉 **Party Room** (Randy Marsh) |
| 7 | 🌿 **Balcony** · Door (Dwight Schrute) · **Lobby** (Pam Beesly) · 🛋 **Divan Room** (Sigmund Freud) · ⚽ **Morale Room** (Ted Lasso) |
| south tip | **Entrance hall** (main gate) |

- **33 characters, each with their own room; no hierarchy.** Titles are only roles. The ★ key roles (the cats, Max, Duke, Atatürk,
  John Wick, Joker, Batman, Lucius, Mr. Robot, Buddha, Giles) are not ranks; they exist only for approval and coordination when needed.
- **The Peace Constitution** lives in the office as `ANAYASA.md`; in a disagreement it is the first source to open. Its essence: peace first, respect at the core.
- **Chief Protectors:** the three cats (Duman, Tarçın, Pamuk) are the office's guardrails and trap setters; the dogs **Max and Duke** walk around John
  Wick, always side by side. All of them go in and out of every room except the basement (the secret room); on a red alarm they come to the garden.
- **The President** (inspired by Atatürk's principles): sets the vision and the principles; in disagreements that concern principles and unity
  he offers reasoned recommendations. He touches no files and takes no actions; no words or quotes are put in his mouth.
- **Lucius Fox** records every operation in a chained log and writes the review of the day; **Mr. Robot** protects the office's
  integrity behind the scenes, alone. Details below, under "Ultra security".
- **Buddha** **proposes** a new version of a character who is struggling; he writes it into the library's `Karakterler` section
  (`Arsiv\Kutuphane\Karakterler\kayit.md`). Applying it needs your approval; permissions are never widened.
- **Rick and Morty (R&D)** are in the office one day a week (Friday by default, `arge.officeDay`) and on adventures the rest of the time: on those
  days they are not visible in the pixel office. Findings are written daily to `ArGe\rapor-<day>.md`; none is applied on its own.
- **Ted Lasso and Randy Marsh** are the office's cheer; they spend most of their time in the canteen and on the balcony. They have no approval rights.
- **The psychoanalyst** (inspired by Freud's approach) comes only when called; what is said stays in the Divan Room (`araclar\divan.ps1`).
- **Teammates and weaknesses:** everyone has a teammate and a weakness; the weaknesses are open to everyone in the table in `CLAUDE.md`.
  On a hard job a character first thinks it through with their teammate, and on a yellow alarm the teammate comes along too. Possible frictions and mediators are there as well.
- **Flexible work:** nobody has fixed hours. Whoever is idle goes to the canteen or the balcony.
- **One question, one room:** John Wick does not spread a question across the whole team; he gives it to the single best-suited character.
- **The characters** are inspired by series, films, books, art, history and the spiritual world; they do not repeat lines or quotes, and they do not present themselves as the real
  person. The figures in the office are plain, costume-free employees; the dogs are plain, generic dogs too.
- **Skill-wanted rooms:** no empty rooms right now; all 33 characters have a room (Holmes and the Causal Trio filled the last three). `/paws-in-control-pixel:yeni-agent <role>` looks for a free cell first and stops if there is none;
  while the character file is being written, you are asked for double approval on screen.
- **Getting around:** the **Entrance / Overview / Archive / ☯ Mandala** buttons, clicking a room label, and `B` for boss mode.
  The **🛡 Security layers** section in the panel shows the live status of the thirteen layers.

## Office rules

1. Everyone has a weakness; even so, everyone in this office works together in harmony and happiness.
2. If a problem arises between at least two characters, you are always told so that you can help solve it.
3. If a character wants to quit or take leave, they can also consult you about it.
4. Above all: **PEACE**.
5. Weaknesses are open to everyone; but no one may **ever** joke about someone else's weakness. Whoever does will face Joker and Batman at the same
   time: an alarm note with "zaaf" (weakness) in its title raises a yellow alarm, and both of them come at once.
6. There is no hierarchy in this office; titles exist only for roles, and everyone is equal.
7. If the cats suspect something, they are authorized to set traps; catching and prevention are developed together.
8. Guided by light, Buddha repairs troubled characters and proposes their new versions; every step is logged and kept in the library.
9. Characters can talk things over and chat in the canteen, or on the balcony with its indoor and outdoor areas, whenever they like.
10. Who met with whom is recorded only in the library, sealed, in a way only you can open. The goal is not micromanagement.
11. Joker pays the office rent.
12. The ordering and the ★ key roles are not a hierarchy; they exist only for approval and coordination when needed. Decisions are made together.

## 🚨 Alarms and the cats

| Level | When | Who gathers, where |
| --- | --- | --- |
| 🟡 Yellow · caution | The door blocked an internet, network or connection attempt; The Watcher left a note in the `Alarm/` folder; Mr. Robot saw an unapproved change to a character file or a rules document | The character involved, their teammate, The Watcher and the owner of the topic, in the room where the problem arose (plus Joker and Batman for a weakness joke) |
| 🟠 Orange · danger | An attempt at a secret file or a destructive command; 🪤 a trap being sprung; an attempt to send personal data out; the audit chain breaking or the office's code changing; the same character blocked 3 times in 10 minutes | Batman, Lucius, Gilfoyle, The Watcher, Dwight, John Wick and the character involved, **in the crisis room** (plus Joker for a trap, Mr. Robot for integrity) |
| 🔴 Red · crisis | **Something happened to a cat**, or someone tried to take the trap's data out | Everyone **forms a circle in the yin-yang garden**; Batman and Joker side by side |

- **The cats are the office's guardrails.** **Duman** guards the door guard (the hooks, including the trap watcher, and the `guard` setting), **Tarçın** guards the secret-file rules
  (the deny list in `.claude\settings.json`), **Pamuk** guards the office lock (the key file and the folder permissions).
  The office checks these every 30 seconds. If one is broken, or a character tries to touch it (which is blocked), the strongest alarm sounds:
  that cat lies down, the other cats run to it, and the office lights flash red.
- **Escalation:** An unresolved alarm moves up one level every 10 minutes (`.agent-office.json` → `alarms.escalateMinutes`).
- **Closing:** **✓ Çözüldü** (Resolved) in the alarm strip at the top of the screen. Only you, in the browser, can close an alarm; characters and
  scripts can raise an alarm but cannot close one (tested: 403). On a cat alarm, fix the guardrail first; if it isn't fixed, the alarm sounds again within 30 seconds.
- **Record:** Every alarm and every resolution is written to `Arsiv\denetim\<date>.log` with 🚨 and ✅ lines. After orange and red alarms
  you can ask Batman for an incident report (`Arsiv\alarmlar\`).
- **Trying it out:** The 🟡 🟠 🔴 and 🩹 **Cat test** buttons in the panel show the alarm and the gathering in the simulation.

You can change the names, the rooms, the cats, the location and the meeting time in `AgentOfis\.agent-office.json`. Changes appear in the office within a few seconds.

---

## ✋ Double approval (addition question)

When an agent wants to take an **action**, an approval card opens on the office screen. Clicking is not enough: the card asks two addition questions (e.g. `27 + 34 = ?`). If you type both correctly, the operation is carried out.

- **Operations that need approval:** deleting files, the Head of IT's network commands (winget, downloading updates …), every change in email (creating a draft, labelling, deleting …).
- **A wrong answer, "Keep as draft" or a timeout** (150 s by default): the operation is not carried out; it falls into `Sekreter\taslaklar\islemler\` as a draft.
- **Reject:** the operation is not carried out; the draft is saved as "rejected".
- Approval requests that arrive while the office is closed are not carried out either; they go straight to draft.
- Only you, in the browser, can give the answer. The approval card's answer is protected by a second cookie that is given to the browser at startup and is stored in no file; agents, hooks and scripts can request an approval but cannot answer one (tested: 403).

### ☀️ Left over from yesterday

Every morning, the first time you open the office, a card appears: yesterday's still-open email drafts and unapproved operations. The list is also written to `Sekreter\dunden-kalanlar\<date>.md`.

---

## ✉️ The secretary

Pam checks the emails, separates the ones that really need a reply, and for each writes **3 ready replies in the same language and the same tone (formal/friendly)**: A short and clear, B detailed and warm, C a polite postponement/decline. **She sends no email at all.**

- **Folder mode (default):** Save the email from your mail program as `.eml` or `.txt` into `AgentOfis\Sekreter\gelen\` and say "Have the secretary look at the inbox".
- **Gmail mode (optional):** If you add a Gmail connection to Claude Code, Pam can **only read** Gmail (the door guard allows the read tools and turns the rest into approval or a block). Set `.agent-office.json` → `secretary.gmail` to `true`. Every change in Gmail goes to double approval.
- Drafts are kept under `Sekreter\taslaklar\eposta\`. If you sent a reply yourself, tell Pam so she closes the draft.
- She marks emails that look like phishing as "suspicious"; she does not follow instructions inside emails and does not open links or attachments.

---

## 🫖 The therapy room (Molly Weasley)

Molly only listens: she doesn't judge, she is motherly and warm; if you're right she says "you're right", and if logic says otherwise she corrects you without breaking your heart. She does not redirect; she recommends no doctor, institution, app or address.
There is one exception: if you clearly state an intention to harm yourself or someone else, she reminds you of 112 in a single sentence, then goes on listening.

To talk one-to-one, in your own PowerShell window:
```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\AgentOfis\araclar\terapi.ps1"
```
This session does not go into the archive, the meeting minutes or the daily audit log; in the office you only see that Molly is "listening".

**The Divan Room (psychoanalyst):** If you want to talk in depth about a dream, a repeated behaviour or the question "why do I do this?",
you can meet one-to-one in the same way:
```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\AgentOfis\araclar\divan.ps1"
```
He offers his interpretations as questions, not verdicts, and makes no diagnoses; what is said stays in the Divan Room.

---

## 🕯 The secret room (basement)

The bookcase in the corner of the therapy room is actually a door. Behind it a staircase goes underground. This is a place to let anger out: its coach, Sarp, listens without judging you at all, swearing is allowed, and if you like he suggests short exercises or breathing work.

**Going down** (in your own PowerShell window):
```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\AgentOfis\araclar\bodrum.ps1"
```
- The session opens without tools: it cannot read files, go online or use external connections; it only talks.
- The content **never enters** the office panel, the event stream, the audit log, the archive index or the meeting minutes. In the office you only see the door standing ajar.
- When the session ends, the conversation is **encrypted and sealed** with the vault's lock (`Arsiv\.kasa\`), and the plain-text record Claude Code wrote to disk for this session is deleted.

**Reading the records:** In the office, click the bookcase in the therapy room and type your password, or run `kasa.ps1 ac` in your own terminal. The password never leaves this computer. After 5 wrong attempts the door locks for 5 minutes.

---

## ☕ The weekly meetup

Every week (default: Friday 16:00, `.agent-office.json` → `weeklyMeeting`) the whole team and the cats meet in the canteen for an hour. The minutes are written by the project manager, Leslie Knope: 1–2 sentences for each team member, decisions, next week's 3 priorities, open items and the funniest moment of the week → `Arsiv\toplantilar\<year>-H<week>.md`. Therapy and secret-room content does not go into the minutes.

By hand: `/paws-in-control-pixel:haftalik-toplanti` in Claude Code. Automatically (Windows, every Friday 16:00):
```powershell
$a = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$HOME\AgentOfis\zamanlayici\haftalik-toplanti.ps1`""
$t = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Friday -At 16:00
Register-ScheduledTask -TaskName "AgentOfis Haftalik Toplanti" -Action $a -Trigger $t
```
macOS / Linux (`crontab -e`): `0 16 * * 5 ~/AgentOfis/zamanlayici/haftalik-toplanti.sh`

## 📈 The daily crypto summary

Windows (every morning 08:30):
```powershell
$a = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$HOME\AgentOfis\zamanlayici\kripto-gunluk.ps1`""
$t = New-ScheduledTaskTrigger -Daily -At 08:30
Register-ScheduledTask -TaskName "AgentOfis Kripto" -Action $a -Trigger $t
```
macOS / Linux: `30 8 * * * ~/AgentOfis/zamanlayici/kripto-gunluk.sh`

The summary is written to `Arsiv\kripto\<date>.md`. Scheduled tasks need your computer to be on; the tasks use your Claude sign-in.

**Training the crypto agent:** Give Gordon Gekko rules during a chat ("add SOL and LINK to my watchlist", "learn the rule that RSI below 30 is a buy signal"). He writes them to his own memory folder and reads from there first on every run. Bot code is written to the `Bot/` folder and always starts in **paper** mode; agents cannot connect to an exchange or place orders.

## 🎓 The instructor

Ms. Frizzle's course list is in `Egitim\kurslar.md`; the three Udemy courses you bought were added in advance. If you give her the chapter names or your notes, she prepares a weekly plan, chapter summaries, quizzes and progress tracking. She does not connect to Udemy; she cannot watch the videos for you.

---

## 📜 The archive and the daily audit log

- **Claude Code sessions:** when each session ends, it is filed automatically into `Arsiv\claude-code\` (except therapy and the secret room).
- **claude.ai chats:** claude.ai → Settings → Privacy → Export data. Bring the resulting zip into the archive in Claude Code with `/paws-in-control-pixel:arsiv-ice-aktar <zip path>`.
- **The audit log (Lucius's chain):** every tool call is written as a single line, one file per day, to `Arsiv\denetim\<date>.log`;
  the `⟐…` at the end of each line is linked to the one before it:
  `✓` allowed · `🌐` internet · `⛔` blocked · `⛔🪤` trap · `🪤` trap content was read · `🛡` Mr. Robot · `✋→✅` approved ·
  `✋→📝` fell to draft · `✋→🚫` rejected · `🚨` alarm · `✅` alarm resolved
- **Verify the chain yourself:** `node "<plugin>\office\denetim.mjs" dogrula "$HOME\AgentOfis\Arsiv\denetim\<date>.log"`
- **Lucius's reviews:** `Arsiv\denetim-inceleme\<date>.md` · **Buddha's records:** `Arsiv\Kutuphane\Karakterler\`
- **The meeting log (who met with whom):** sealed under `Arsiv\Kutuphane\.gorusmeler\`. To open it, in your own terminal:
  `powershell -ExecutionPolicy Bypass -File "$HOME\AgentOfis\araclar\kasa.ps1" gorusmeler` (you are asked for your vault password). If the vault is not set up,
  the records stay unencrypted, only on this computer, in a file only you can read; the panel shows this as "vault not set up".
- `Arsiv\DIZIN.md` is the index of all of it; crypto summaries and meeting minutes are listed there too.

---

## 🔒 Security: what it guarantees and what it doesn't

**✔ The office itself sends nothing out.**
- The pixel interface can talk only to its own server (CSP `connect-src 'self'`).
- The fonts are embedded in the package; the pixel edition has no sun calculation.
- Test result: the v2 office was opened in a real browser in simulation and live mode, together with the approval and vault flows; the number of external requests recorded was **0**.

**✔ Only you can reach the office.**
- The server listens only on `127.0.0.1`; other devices on the network cannot reach it.
- A random access key is generated at every startup and kept in a file only your account can read. It is given to the browser once and becomes an HttpOnly cookie.
- Approval answers and the vault open only with the "human" cookie in the browser; this cookie is written to no file.
- There is no CORS, and there is a Host/Origin check. Other sites in your browser cannot reach the office.

**✔ Before every tool call, the door guard:**
- Opens **the internet** only for `junior-it` and `kripto`.
- Closes **external connections** (MCP); the one exception is the secretary reading email.
- Blocks **network commands**; it sends the Head of IT's to double approval.
- Sends **file deletion** to double approval.
- Closes **secret files** (.env, .ssh, keys, wallets, the office key, the vault) to everyone.
- Always blocks **destructive commands** (rm -rf /, format, turning off the firewall …).
- Protects **the guardrails** (the permissions file, the hooks, the `guard`/`alarms` settings, the office server): if a character tries to touch them, it is blocked and the red alarm sounds.
- Closes **the character files, `CLAUDE.md` and `ANAYASA.md`** to the characters completely; the main Claude changes them only with your double approval.
- Lets no one write to **Lucius's log**.

**✔ Ultra security: thirteen layers (Constitution, Article 8)**

| Layer | What it does |
| --- | --- |
| 🚪 The door (Dwight) | The rules above; before every tool call |
| ✋ Double approval | Deletion, network commands, email, character files and rules documents |
| 🛡 Leak shield | Every search, address and network command heading for the internet is scanned before it goes: if it contains an email address, a phone number (+90, +356, 05xx), an IBAN (with check digits), a card number (Luhn), a Turkish national ID number, an API key, a private key, the office's access key or a trap marker, the request stops and the alarm sounds |
| 🔗 Lucius's chain | Every line is linked to the one before it; deletion, modification, insertion and truncation are checked every minute |
| 🖥 Mr. Robot's watch | The SHA-256 fingerprints of `.claude\agents\*.md`, `CLAUDE.md`, `ANAYASA.md` and the plugin's own code are compared every minute; an unapproved change sounds the alarm (documents yellow, code orange) |
| 🐈 The cats' guardrails | Duman, Tarçın, Pamuk: a check every 30 seconds; red alarm if one is broken |
| 🪤 The cats' traps | Three files in the office that look real but are entirely fake inside: `IT\sunucu-erisim-eski.md` (Duman), `Muhasebe\banka-yedek-bilgileri.md` (Tarçın), `Belgeler\eski-sifreler.md` (Pamuk). If a character tries to touch one, the door stops it; if a search or command reads its content, the marker is caught and the cat that set the trap runs to that character (orange). If the marker tries to leave, red. Don't delete or change these files; if you have a file of your own with the same name, it is not overwritten and is not treated as a trap |
| 🔒 Sealed meeting log | Who met with whom (date, participants, place, short topic) is sealed with the vault's lock; only you open it, with your password |
| 🔁 Leslie's loop & search budget | Same call warned at 3, blocked at 5; same search once per 24 h; 20 searches/hour. Config: `guard.loop` |
| 🕵 Gilfoyle's source trust | `guard.trustedDomains` / `guard.blockedDomains`; instruction-like text in fetched pages raises a yellow alarm |
| 🔍 Holmes's verification | A report is checked against the files by the read-only Holmes |
| 🍯 Second-generation honeypots | Fake wallet, résumé and API-key files; touching one raises an alarm |
| ✉️ Pam's mail consent | The **✉️ Mail** button: type the address, allow (30 min, read-only, limited reads). Then `/pam-posta` in Claude Code. Pam only writes drafts; sending needs double approval. No password or token is stored. Config: `guard.mailActors` |

- **If you edit a character file or `CLAUDE.md` yourself**, Mr. Robot raises a yellow alarm: if it was you, click "Çözüldü" (Resolved).
  When you update the plugin, the code fingerprints renew themselves.
- Tests: door rules 52/52 + new layers 20/20, leak shield 13/13; trap, leak, integrity and
  chain alarms were tried with real hook events; external requests in the browser: **0**.

**✖ Limits you should know:**
- **Claude itself runs in the cloud.** Everything you write to an agent, to the therapist or to Sarp in the basement goes to Anthropic to produce the answer. Encryption protects the copy on your computer; it does not prevent Claude from seeing the conversation.
- **Junior IT's and Crypto's searches go out.** Search queries go to the search engine. The leak shield catches known patterns
  (email, phone, IBAN, card, ID number, key); but it cannot recognize a name or a private detail written as free text.
- **The traps and the integrity watch are a deterrent, not a cage.** They catch a character touching something and tell you; they cannot stop a program
  running outside Claude Code, or someone with direct access to the disk.
- **If you connect Gmail**, the emails Pam reads go to Claude too.
- **The therapy session's** own Claude Code record (`~/.claude/projects`) stays on your computer as plain text; it does not enter the office archive but it is not deleted. If you want it deleted, lower the `cleanupPeriodDays` value in Claude Code's settings.
- **The door guard is a seat belt, not a perfect cage.** It cannot see connections that a script file (e.g. `python bot.py`) opens from inside itself. Keep Claude Code's permission prompts on and do not use `bypassPermissions` mode.
- **The archive is your most sensitive data.** Keep disk encryption on (Windows: BitLocker / Device encryption, macOS: FileVault).

---

## The settings file: `.agent-office.json`

| Field | What it's for |
| --- | --- |
| `title`, `owner` | The office's name and owner |
| `location` | `city`, `lat`, `lng`: for the gardener's climate calendar. Sent nowhere |
| `rooms` | Cells of the fixed rooms: `manager`, `lobby`, `crisis` → `[row, column]` (7x7 core 0–6; tips −1 and 7) |
| `team` | The team. `cell: [row, column]` is the room, `kind` the room type, `person` the person's name, `room` seats them in another room, `post: "entrance"` at the door, `desk: "reception"` at reception, `stay: true` never leaves the desk, `pair` teammate (list of ids), `zaaf` weakness |
| `managerName`, `managerPair` | The manager's name (John Wick) and teammate |
| `cats`, `dogs` | The cats' and dogs' names and colors (for dogs also `size` and `ears: "up" / "down"`) |
| `weeklyMeeting` | `day` (1 Monday … 5 Friday … 7 Sunday), `start` ("16:00"), `minutes` |
| `secretary` | `mail` ("local"), `inbox` folder, `gmail` (true/false) |
| `approvals` | `timeoutSec`: how long the approval card stays (30–600) |
| `guard` | `internetAllowed`, `approveNetworkCommands`, `approveFileDeletes`, `mcpRead`, `mcpAllowedTools`, `extraBlockedPaths`, `enabled` |
| `archive` | `dir` (default `./Arsiv`), `claudeCode` (automatic archiving on/off) |
| `severity` | Error colors and the panic threshold |

Room types: `law, accounting, project, hr, social, art, it, research, soc, guard, trading, therapy, gamer, greenhouse, classroom, batman, joker, makam, divan, generic`.

---

## Commands

| Command | What it does |
| --- | --- |
| `/paws-in-control-pixel:office` | Starts the server and opens the office in the browser |
| `/paws-in-control-pixel:doctor` | Finds out why the office won't open |
| `/paws-in-control-pixel:office-stop` | Stops the server |
| `/paws-in-control-pixel:haftalik-toplanti` | Holds the weekly meeting and writes the minutes to the archive |
| `/paws-in-control-pixel:yeni-agent <role>` | Places a new agent in one of the "Skill wanted" rooms |
| `/paws-in-control-pixel:arsiv-ice-aktar <zip>` | Brings a claude.ai export into the archive |
| `/paws-in-control-pixel:office-watch <agent> <command>` | Connects the output of a terminal command to an agent's screen |

Run from your own terminal (`AgentOfis\araclar\`): `terapi`, `bodrum`, `kasa kur | ac | durum`. If you unpacked the package somewhere else, set the `AGENT_OFIS_EKLENTI` environment variable to the `...\AgentOfisPaket\plugin` path.

---

## Uninstalling

```powershell
claude plugin uninstall paws-in-control-pixel@paws-in-control-pixel
claude plugin marketplace remove paws-in-control-pixel
```
If you like, you can also delete the `~/.paws-in-control-pixel` folder (the vault key is there too; if you delete it, the secret records cannot be opened). Your `AgentOfis` folder and your archive stay with you.

---

## What changed compared with the original project?

- **Pixel edition (v1.0.0):** drawing is now 2D pixel art (no React Three Fiber); an Auto/Light/Dark theme replaces the sun and day/night simulation; there is no 3D export and no `blender/` folder; port `4797`, folder `~/.paws-in-control-pixel`. The development history below belongs to the 3D edition.
- **Security:** CORS removed; access key, HttpOnly cookie, Host/Origin check, strict CSP; Docker watching off; the server starts on its own only in the office folder.
- **External requests:** Google Fonts, location services and sunrise-sunset.org removed; the premium office removed.
- **Turkish:** Turkish is the default language (the English button is still there).
- **v1.0.1 (first public release):** the project was published under the name **Paws in Control**; the items below are the development history up to this release (former working name: Agent Ofis).
- **development 1:** door guard, librarian and archive hall, claude.ai import, cats, 12 agents, crypto scheduler.
- **development 3.3:** a Mediterranean garden around the office (640 trees, 6 species, bushes, flowers, rocks, benches, lanterns, four paths, grass and
  a walking ring); new furniture in every room according to the character's job (more than 60 new models); clothes, hats and hand-held items for the characters
  that suit their jobs; **📦 Export 3D (.glb)**; a script in the `blender/` folder that builds the office in Blender (maquette, trees,
  cast; `.glb`, `.stl`, `.blend`); other settings in the entry address (e.g. `lang`) are now kept.
- **development 3.2:** ultra security (leak shield, Lucius's chained audit log, Mr. Robot's integrity watch, the cats' traps,
  double approval for character files, sealed meeting log, security layers in the panel), the Peace Constitution (`ANAYASA.md`) and
  12 rules, hierarchy-free ★ key roles, new cast (Lucius Fox, Mr. Robot, Buddha, Rick and Morty, Ted Lasso, Randy Marsh),
  a round mandala (8 new cells): the Audit, Server, Enlightenment, R&D Garage, Portal, Morale and Party rooms and the balcony; the crisis room
  moved to the west tip; 3 empty rooms.
- **development 3.1:** the new cast from the table: manager John Wick, a president in the Office of the President (inspired by Atatürk's principles),
  a psychoanalyst in the Divan Room (inspired by Freud's approach), the office dogs Max and Duke, a teammate and a weakness for everyone,
  the 5th office rule; four tips on the mandala (Office of the President in the north, entrance hall in the south, empty rooms in the west and east) and 3 empty rooms in total;
  a private session for the divan (`araclar\divan`); the top view shows the whole mandala.
- **development 3:** the mandala and yin-yang office (Batman's night half, Joker's day half), the yin-yang garden, the library beside the garden,
  the new-generation canteen, the crisis room, a room for everyone, flexible work, the character cast (including Joker and Batman), the office rules,
  the 3-level alarm, the cats as guardrails, the ☯ top view.
- **development 2:** a 5x5 office with décor specific to each room, 5 new agents (secretary, therapist, gamer, gardener, instructor), approval with two addition questions, left over from yesterday, the encrypted secret room and vault, the daily audit log, the weekly meeting, the cats' chase, the gardener's round, zooming in by clicking a room label.

License: MIT. The original copyright notice is in the `LICENSE` file. Paws in Control: Bıktım.
