# Apartman Yönetim Sistemi

Apartman ve site yöneticileri ile daire sakinlerinin aidat, gelir/gider, duyuru ve talep süreçlerini düzenli şekilde takip edebilmesi için geliştirilmiş web uygulaması.

## Ne İşe Yarar?

Apartman içindeki tüm dairelerin doluluk durumunu, ev sahibi/kiracı bilgilerini, aylık aidat ödemelerini ve bina giderlerini kayıt altına alır. Yöneticiler tek tıkla PDF ve Excel raporları dışa aktarabilir, daire sakinleri ise kendi hesaplarıyla borç ve duyuruları görebilir.

## Öne Çıkan Özellikler

- **Yönetici & Daire Sakini Panelleri:** Rol bazlı yetkilendirme ile ayrı kullanım ekranları.
- **Daire ve Sakin Takibi:** Kat/daire bilgileri, ev sahibi ve kiracı kayıtları, iletişim bilgileri.
- **Aidat ve Gelir/Gider Yönetimi:** Aylık aidat oluşturma, ödeme durumu güncelleme ve finansal özet takibi.
- **PDF & Excel Dışa Aktarma:** `pdfkit` ve `exceljs` kütüphaneleri ile rapor oluşturma.
- **Çoklu Dil Desteği:** Türkçe ve İngilizce arayüz seçeneği.

## Kullanılan Teknolojiler

- **Backend:** Node.js (`>= 22.5.0`, yerleşik `node:sqlite`), Express.js, `express-session`, `bcryptjs`, `multer`, `pdfkit`, `exceljs`
- **Veritabanı:** SQLite (ilk çalıştırmada `apartman.db` otomatik oluşturulur ve örnek veriler yüklenir)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript

## Kurulum ve Çalıştırma

```bash
npm install
npm start
```

Uygulama varsayılan olarak **`http://localhost:3050`** adresinde çalışır. *(Windows'ta `baslat.bat` dosyasını da kullanabilirsiniz.)*

## Örnek Test Hesapları

| Rol | Kullanıcı Adı | Şifre |
| --- | --- | --- |
| **Yönetici** | `admin` | `admin123` |
| **Daire Sakini** | `daire1` | `123456` |
| **Daire Sakini** | `daire2` | `123456` |
