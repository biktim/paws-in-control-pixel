# 🐾 Paws in Control Pixel

**A 2D pixel-art office for your Claude Code agents that runs only on your own computer. Lighter than the 3D original.**

*Dedicated to my cats Voon, Batman and Maya.* 🐾

**Version 1.0.0.** The pixel edition of [Paws in Control](https://github.com/biktim/paws-in-control). Fork it, change it, make it yours.

🇹🇷 [Türkçe README](README.tr.md) · 📖 [10 real scenarios](EXAMPLES.md) · 🛠 [Setup guide](docs/en/SETUP.md) · 🔒 [Security](SECURITY.md)

> **Same office, drawn in pixels.** The cast, the thirteen security layers and the office rules are the same as in the 3D original. The only difference is the picture: 2D pixel art on a single canvas, drawn at most 4 frames a second when idle and 12 when busy, so it is much lighter on your computer.
>
> **Side by side.** It has its own port (`4797`), its own folder (`~/.paws-in-control-pixel`) and its own variables (`PAWS_PIXEL_HOME`, `PAWS_PIXEL_PORT`), so both plugins can be installed together. In one office folder, run **one at a time**.

Seen from above, the office is a mandala with a yin-yang garden at its heart: the west half belongs to Batman, the east half to Joker. 33 characters each have a room, a job, a teammate and a weakness. There is no hierarchy; peace comes first, and the owner approves every action.

It is a Claude Code plugin. Each character is a subagent; a gate hook checks every tool call before it runs; a local page draws the office as pixel art and shows who is doing what, live.

## Why it exists

- **Local only.** The server listens on `127.0.0.1`. The page makes zero external requests. Nothing is uploaded anywhere.
- **You approve actions.** Deleting, network commands, email changes and character files need two simple sums typed by you. A wrong answer keeps the action as a draft.
- **Thirteen security layers** that are code, not promises. See them fire in [EXAMPLES.md](EXAMPLES.md).
- **It is pleasant to watch.** Characters walk to their desks, meet in the canteen, gather when an alarm sounds. Three cats and two dogs keep an eye on everything.

## The thirteen layers

| # | Layer | What it does |
|---|---|---|
| 1 | 🚪 The door (Dwight) | Checks every tool call: internet for two characters only, secret files closed, destructive commands blocked |
| 2 | ✋ Double approval | Two addition questions, typed by the owner, before anything is deleted, sent or changed |
| 3 | 🛡 Leak shield | Outgoing searches are scanned for emails, phone numbers, IBANs, cards, ID numbers and keys |
| 4 | 🔗 Lucius's chain | A hash-chained audit log; change or delete a line and the chain breaks |
| 5 | 🖥 Mr. Robot's watch | Character files, rules and the office's own code are fingerprinted every minute |
| 6 | 🐈 The cats' guardrails | Touching the gate, the secret-file rules or the office lock is a red alarm |
| 7 | 🪤 The cats' traps | Three bait files with fake contents catch anyone looking where they shouldn't |
| 8 | 🔒 Sealed meeting log | Who met whom is sealed with the owner's vault key |
| 9 | 🔁 Leslie's loop & search budget | Repeating the same call, or the same search twice in 24 h, is warned then blocked; hourly search budget saves tokens |
| 10 | 🕵 Gilfoyle's source trust | Fetched pages are rated by domain; blocked domains are refused and text that tries to give the agent orders is flagged |
| 11 | 🔍 Holmes's verification | Reports are checked against the files by a read-only inspector before you rely on them |
| 12 | 🍯 Second-generation honeypots | Fake wallet, résumé and API-key bait; touching them is an alarm |
| 13 | ✉️ Pam's mail consent | Pam reads mail only after you type the address in the window: read-only, 30 minutes, limited reads, drafts only |

## The cast

Management: Atatürk (principles), John Wick (manager), Leslie Knope (projects), Pam Beesly (inbox drafts), Rupert Giles (archive).
Security and tech: Batman, Lucius Fox, Mr. Robot, Dwight Schrute, The Watcher, Gilfoyle, Dinesh, Sherlock Holmes (verifies reports).
Insight and decisions: Dr. House (root cause), Doctor Strange (what-if simulation, desk in the Manager's room), Billy Beane (options and experiments). They only write reports and drafts.
Specialists: Harvey Specter (legal), Oscar Martinez (accounting), Gordon Gekko (crypto, paper only), Toby (HR), Kelly (social), Dalí (art), Ms. Frizzle (courses), Rick and Morty (R&D).
Care and cheer: Molly Weasley (listens only), Freud, Buddha, Ted Lasso, Randy Marsh, Scott Pilgrim, Samwise, Joker, the cats Duman, Tarçın and Pamuk, the dogs Max and Duke.

The full table with rooms, teammates and weaknesses is in [KARAKTERLER.md](KARAKTERLER.md).

## Quick start

You need [Claude Code](https://claude.com/claude-code) and Node.js 18+. Nothing is installed from a store; the plugin is read straight from this folder.

```bash
git clone https://github.com/biktim/paws-in-control-pixel.git ~/AgentOfisPaket
cp -r ~/AgentOfisPaket/ofis-sablonu ~/AgentOfis          # your office folder

claude plugin marketplace add ~/AgentOfisPaket
claude plugin install paws-in-control-pixel@paws-in-control-pixel

bash ~/AgentOfis/araclar/kasa.sh kur                     # set the vault password (in your own terminal)

cd ~/AgentOfis && claude
# then type:  /paws-in-control-pixel:office
```

The office opens in your browser (at `127.0.0.1:4797`). Switch to **Live** in the right panel. Add `?lang=en` to the address for English labels (the interface is Turkish first).

Windows steps (PowerShell), optional settings and everyday use are in the [setup guide](docs/en/SETUP.md) (Turkish original: [KURULUM.md](KURULUM.md)).

## Things to try

- "Have the crypto agent prepare today's market summary."
- "Ask the secretary to look at the emails in `Sekreter/gelen`." (three draft replies each, none sent)
- "Have IT delete the `build` folder." (answer the two sums, or get one wrong and watch it become a draft)
- The **Alarm test** and **Cat test** buttons show the yellow, orange and red gatherings.

Ten scenarios with real output: [EXAMPLES.md](EXAMPLES.md).

## Pixel edition notes

- The office is always seen from above; click a room to zoom in, **🗺 Overview** to go back. The theme follows your system (Auto) or you can pick Light or Dark.
- Every room is coloured for its owner's job, and every character is a small pixel figure dressed for the part (inspired, never a costume). Furniture is plain coloured blocks in this edition.
- There is no 3D export, no `blender/` folder, no sun or day/night simulation.
- In Live mode everyone sits at their own desk. Now and then a group goes for coffee or a short meeting (friends and pairs move together, the dogs follow John Wick), and Rick and Morty sometimes step through the green portal in Rick's garage. The **Calm / Lively / Crowded** switch in the panel sets how often.
- In one office folder only one of the two plugins runs; stop it before you start the other.

## What's in the repository

| Folder | Contents |
|---|---|
| `plugin/` | The Claude Code plugin: hooks, the gate, the local server, commands and the built pixel page (`plugin/ui`) |
| `ofis-sablonu/` | The office template: 32 agent files, `CLAUDE.md`, the constitution (`ANAYASA.md`), helper scripts |
| `app/` | Source of the pixel page (React + Canvas 2D). `npm install && npm run build` rebuilds `plugin/ui` |
| `docs/` | English documents and the performance notes (`docs/PERF.md`) |

## Documents in both languages

| Türkçe (original) | English |
|---|---|
| [README.tr.md](README.tr.md) | [README.md](README.md) |
| [KURULUM.md](KURULUM.md) | [docs/en/SETUP.md](docs/en/SETUP.md) |
| [ORNEKLER.md](ORNEKLER.md) | [EXAMPLES.md](EXAMPLES.md) |
| [KARAKTERLER.md](KARAKTERLER.md) (TR + EN) · [characters.json](characters.json) | [KARAKTERLER.md](KARAKTERLER.md#english) |
| [ofis-sablonu/ANAYASA.md](ofis-sablonu/ANAYASA.md) | [docs/en/CONSTITUTION.md](docs/en/CONSTITUTION.md) |
| [ofis-sablonu/CLAUDE.md](ofis-sablonu/CLAUDE.md) | [docs/en/CLAUDE.md](docs/en/CLAUDE.md) |

The office itself runs on the Turkish files; the English ones are faithful translations for reading.

## Tests

Each release is checked on a clean install: plugin validation, 52 gate cases, 42 alarm-severity cases, vault tests, room reachability for all 33 desks, the ten scenarios in [EXAMPLES.md](EXAMPLES.md) through the real hook, and a headless-browser run on the pixel page that must show 0 external requests and 0 page errors.

## Contributing

Version 1.0.0 is a starting point. Anyone who wants to take it further is welcome: new rooms and skills, more languages, better sprites. Open an issue or a pull request.

## Credits and notes

- 🐾 This project is dedicated to my cats **Voon, Batman and Maya**.
- The 2D pixel edition of [Paws in Control](https://github.com/biktim/paws-in-control).
- Built on [GENERAL009/Agent-Office](https://github.com/GENERAL009/Agent-Office) (MIT). The original license is in [`LICENSE`](LICENSE).
- Adaptation, concept and office design: **Bıktım**.
- This is a fan-made, non-commercial project. Character names belong to their respective owners; the office's figures are original, costume-free designs that are only *inspired by* those characters. No affiliation or endorsement is implied, and no quotes are attributed to real people.
