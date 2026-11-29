// Pam'in posta izni durumunu yazdırır (adres kısmen gizli). Komut: /pam-posta tarafından kullanılır.
import { publicStatus } from './posta.mjs';
console.log(JSON.stringify(publicStatus()));
