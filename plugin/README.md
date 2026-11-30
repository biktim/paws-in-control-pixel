# Paws in Control — Claude Code eklentisi (yerel, Türkçe)

Tarayıcında **yalnızca bu bilgisayarda** çalışan 3D ofis. Claude Code'un alt agentları masalarına yürür, her araç
çağrısı bir konuşma balonunda görünür. Kapı nöbetçisi internet, gizli dosya ve tehlikeli komut erişimini denetler,
kütüphaneci her oturumu yerel arşive kaldırır, ofis kedileri sorunlu odalara koşar. Silme, ağ komutu ve e-posta gibi
aksiyonlar ofis ekranında iki toplama sorusuyla onaylanır; gizli odanın kayıtları şifreli kasada durur.

- `/paws-in-control-pixel:office` — ofisi aç
- `/paws-in-control-pixel:doctor` — açılmıyorsa teşhis
- `/paws-in-control-pixel:office-stop` — sunucuyu durdur
- `/paws-in-control-pixel:arsiv-ice-aktar <zip>` — claude.ai dışa aktarımını arşive al
- `/paws-in-control-pixel:yeni-agent <rol>` — "Skill aranıyor" odasına yeni agent
- `/paws-in-control-pixel:haftalik-toplanti` — haftalık toplantı tutanağı

Kurulum ve güvenlik ayrıntıları için paketin kökündeki `SETUP.tr.md` dosyasına bak.
Orijinal proje: GENERAL009/Agent-Office (MIT).
