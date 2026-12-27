# Apartman Yönetim Sistemi

Apartman ve site yöneticileri ile daire sakinleri için geliştirilmiş; aidat takibi, gelir/gider kayıtları, duyuru ve raporlama (PDF/Excel) özelliklerine sahip web uygulaması.

## Özellikler

- **Rol Tabanlı Giriş:** Yönetici (`admin`) ve daire sakini (`resident`) panelleri.
- **Daire & Sakin Yönetimi:** Daire bilgileri, ev sahibi/kiracı kayıtları ve doluluk durumu takibi.
- **Aidat & Finans Takibi:** Aylık aidat tanımlama, ödeme durumu izleme ve gelir/gider yönetimi.
- **PDF & Excel Raporlama:** `pdfkit` ve `exceljs` ile çıktı alma desteği.
- **Çoklu Dil Desteği:** Türkçe (`tr.js`) ve İngilizce (`en.js`) arayüz.

## Teknolojiler

- **Backend:** Node.js (`>= 22.5.0`, `node:sqlite`), Express.js, `express-session`, `bcryptjs`, `multer`, `pdfkit`, `exceljs`
- **Veritabanı:** SQLite (`apartman.db` ilk çalıştırmada otomatik oluşturulur ve örnek veriler yüklenir)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript

## Kurulum ve Çalıştırma

```bash
npm install
npm start
```

Uygulama varsayılan olarak **`http://localhost:3050`** adresinde çalışır. (Windows'ta `baslat.bat` ile de başlatabilirsiniz.)

## Örnek Test Hesapları

| Rol | Kullanıcı Adı | Şifre |
| --- | --- | --- |
| **Yönetici** | `admin` | `admin123` |
| **Daire Sakini** | `daire1` | `123456` |
| **Daire Sakini** | `daire2` | `123456` |
