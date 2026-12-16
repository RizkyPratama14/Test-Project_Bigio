# Ticket Board (Take Home Test Bejana)

Ticket Board adalah aplikasi web internal untuk tim support, mirip Microsoft Planner. Saat karyawan melapor ada masalah, misalnya printer tidak bisa mencetak atau lupa password email, tim support mencatatnya sebagai tiket, menentukan siapa yang menangani, lalu memantaunya sampai selesai.

### Alur kerja

1. Tiket dibuat dengan judul, deskripsi, priority, dan assignee. Statusnya otomatis `New`.
2. Di board, tiket dipindahkan antar kolom: `New`, `In Progress`, `Waiting for User` (menunggu jawaban pelapor), lalu `Done`.
3. Di halaman detail, detail tiket bisa diubah dan tim bisa saling memberi komentar.

### Yang sudah ada

- Board 4 kolom sesuai status, pindah status lewat dropdown
- Filter berdasarkan assignee
- Membuat tiket lewat popup dan menghapus tiket
- Halaman detail: mengubah tiket, melihat dan menambah komentar

Belum ada login: siapa pun yang membuka aplikasi bisa melihat dan mengubah semua tiket, dan penulis komentar dipilih lewat dropdown.

### Teknologi

| Bagian | Teknologi |
|---|---|
| `frontend/` | React Router (framework mode, SPA), TypeScript, Tailwind CSS v4 |
| `service/` | REST API dengan Express dan TypeScript, struktur MVC |

Frontend hanya mengakses data lewat service. Data disimpan di file JSON, jadi tidak perlu memasang database.

## Instruksi

Butuh Node.js 22.22 atau lebih baru.

```bash
npm install
npm run dev
```

- Aplikasi: http://localhost:5173
- Service: http://localhost:3001

Data disimpan di `service/data/db.json`, dibuat otomatis dari data contoh jika belum ada.

Perintah lain (jalankan dari root):

| Perintah | Fungsi |
|---|---|
| `npm run seed` | Mengembalikan data ke data contoh |
| `npm test` | Menjalankan tes API |
| `npm run typecheck` | Memeriksa tipe TypeScript |

## Endpoint

| Method | Path | Body | Keterangan |
|---|---|---|---|
| GET | `/users` | | Daftar user |
| GET | `/tickets` | | Daftar tiket |
| GET | `/tickets/:id` | | Detail tiket |
| POST | `/tickets` | `title`, `description`, `priority`, `assigneeId` | Membuat tiket berstatus New |
| PUT | `/tickets/:id` | `title`, `description`, `status`, `priority`, `assigneeId` | Mengubah tiket |
| PATCH | `/tickets/:id/status` | `status` | Memindahkan status |
| DELETE | `/tickets/:id` | | Menghapus tiket |
| GET | `/tickets/:id/comments` | | Komentar tiket |
| POST | `/tickets/:id/comments` | `authorId`, `body` | Menambah komentar |

Nilai `status`: `New`, `In Progress`, `Waiting for User`, `Done`. Nilai `priority`: `Low`, `Medium`, `High`. Tanggal disimpan sebagai ISO UTC.

## Cara mengerjakan

Kamu akan melanjutkan pengerjaan repo ini: memperbaiki 4 bug dan membuat 3 fitur. Daftarnya ada di [ISSUES.md](ISSUES.md).

Tenggat: **5 hari kerja**. Perkiraan pengerjaan: **8–10 jam**.

### Menyiapkan repo

1. Buat repo **public** kosong di akun GitHub-mu (tanpa README).
2. Clone starter, lalu arahkan `origin` ke repo-mu sendiri:

```bash
git clone https://github.com/hegaelanda/take-home-test-bejana-2026.git
cd take-home-test-bejana-2026
git remote set-url origin <URL_REPO_KAMU>
git push -u origin main
```

### Branch dan PR

- Satu branch dan satu PR untuk setiap issue, dengan target `main` di repo-mu sendiri.
- PR boleh di-merge sendiri setelah deskripsinya lengkap. Branch jangan dihapus.
- Isi setiap PR:
  - penyebab (bug) atau tujuan (fitur)
  - apa yang berubah
  - cara mengetes

### Penggunaan AI

Boleh menggunakan AI. Pemahamanmu atas kode yang kamu kirim akan diuji saat interview.

### Kalau waktu habis

Kirim yang sudah ada dan tulis apa yang belum selesai. Beberapa issue yang tuntas lebih baik daripada semuanya setengah jadi.

### Mengumpulkan

Kirim link repo-mu lewat email ke alamat yang tertulis di email penugasan.
