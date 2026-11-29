---
description: Skill aranıyor yazan boş bir odaya yeni bir agent yerleştir
argument-hint: <rol, ör. "çevirmen" ya da "satış uzmanı">
allowed-tools: Read, Write, Edit, Glob
---
Kullanıcı ofise yeni bir agent eklemek istiyor: $ARGUMENTS

Ofis yukarıdan bakınca bir mandala: 7x7'lik bir çekirdek, köşeleri basamak basamak kesik, dört yanında birer uç.
Her oda bir hücre: `cell: [satır, sütun]`. Satır 0 en kuzey, satır 6 lobinin olduğu güney sıra.
Satırlara göre kullanılabilen sütunlar: 0 → 1–5, 1 → 0–6, 2 → 0–6, 3 → 0–6 ve uçlar −1 ile 7, 4 → 0–6, 5 → 0–6, 6 → 1–5.
Uçlar: [-1,3] kuzey (Makam Odası), [3,-1] batı (kriz odası), [3,7] doğu (Portal); [7,3] giriş holüdür, oda konmaz.
Ortadaki 3x3 (satır 2–4, sütun 2–4) yin-yang bahçesi, [1, 2–4] kütüphane, [5, 2–4] kantindir; bunlara oda konmaz.
Sütun 0–2 Batman'in yarısı (gece: güvenlik, para, düzen), sütun 4–6 Joker'in yarısı (gündüz: yaratıcılık, bakım, eğlence).

1. `.agent-office.json` dosyasını oku. Dolu hücreleri çıkar: `rooms` içindeki sabit odalar (yönetici, lobi, kriz odası;
   yoksa varsayılanları yönetici [0,3], lobi [6,3], kriz odası [3,-1], balkon [6,1]) ve `team` içindeki her `cell`.
   Geri kalan hücreler "Skill aranıyor" odalarıdır. Rolün havasına uyan yarıda, işine yakın komşuları olan boş bir hücre seç.
   Boş hücre kalmadıysa kullanıcıya söyle ve dur. `.agent-office.json` içindeki `guard` ve `alarms` bölümlerine dokunma.
2. Rol için kısa, Türkçe karakter içermeyen küçük harfli bir kimlik seç (ör. `cevirmen`, `satis`).
   Aynı kimlikte bir `.claude/agents/<id>.md` varsa üzerine yazma; kullanıcıya sor.
3. `.claude/agents/<id>.md` dosyasını, diğer agent dosyalarıyla aynı biçimde yaz:
   - `name`, tek satırlık `description` (ne zaman devredilir), en az yetkiyle `tools`
     (varsayılan: `Read, Write, Edit, Grep, Glob`; internet araçları VERME — internet yalnızca junior-it ve kripto'da),
     `memory: user`, `background: true`
   - Kendine has bir karakter (2–3 cümle: oda, tavır, konuşma tarzı) — gerçek bir kişiyi taklit etmeden
   - Türkçe görev tanımı, çalıştığı klasör, kurallar (gizli dosyalara dokunmama, internete çıkmama, aksiyonlar için iki kez onay, Türkçe yazma)
4. `.agent-office.json` → `team` listesine ekle: `{ "id": "<id>", "name": "<Rol adı>", "person": "<Türkçe bir isim>", "kind": "<oda türü>", "cell": [satır, sütun] }`
   Oda türleri (her birinin kendine has dekoru var): law, accounting, project, hr, social, art, it, research, soc, guard, trading,
   therapy, gamer, greenhouse, classroom, batman, joker, makam, divan, audit, server, light, garage, portal, morale, party;
   uygun tür yoksa `generic`. İstersen `roomName` ile odaya ad ver.
   Karakter dosyasını ve CLAUDE.md'yi yazarken kapı ofis ekranında iki kez onay sorar (ultra güvenlik); bunu kullanıcıya önceden söyle.
   Ofisteki herkes gibi yeni karaktere de bir ekip eşi (`"pair": ["<id>"]`) ve bir zaaf (`"zaaf": "..."`) ver; ikisini kullanıcıya sor,
   bilmiyorsa makul bir öneri yap ve onaylat. Agent dosyasına "Zaafın ve ekip eşin" bölümünü ve diğer dosyalardaki
   "Ofis kuralları (herkes için)" bölümünü aynen ekle.
5. CLAUDE.md'deki ekip tablosuna bir satır ekle (ekip eşi ve zaaf sütunlarıyla).
6. Kullanıcıya tek satırla: ofiste "Skill aranıyor" tabelasının kalkacağını ve yeni çalışanın kapıdan girip odasına yürüyeceğini söyle
   (sayfa açıksa birkaç saniye içinde).
