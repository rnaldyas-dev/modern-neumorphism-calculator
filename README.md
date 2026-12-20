# Modern Neumorphism Calculator

Kalkulator web sederhana dengan tampilan neumorphism, dibuat dengan HTML, CSS, dan JavaScript vanilla — tanpa framework atau build step.

## Fitur

- **Operasi dasar** — tambah, kurang, kali, bagi
- **Persen** — dihitung relatif terhadap operand pertama saat operator `+` atau `-` pending
- **Dukungan keyboard** — angka 0–9, operator, `Enter`/`=`, `Backspace` (hapus), `Escape` (clear)
- **Responsive** — tampilan menyesuaikan dari desktop hingga layar kecil
- **Desain neumorphism** — bayangan lembut, kartu melayang, tombol dengan efek raised/pressed
- **Penanganan edge case** — pembagian nol menampilkan `Error`, operator ganda dihindari, angka panjang otomatis diperkecil font-nya

## Cara menjalankan

Tidak perlu install apa pun. Buka `index.html` langsung di browser:

```
index.html
```

Atau double-click file tersebut. Semuanya berjalan dari file lokal.

## Struktur file

```
Calculator/
├── index.html       # Struktur markup: header, display, keypad (tombol 4×5)
├── style.css        # Desain neumorphism: token warna/bayangan, grid keypad, responsive
├── script.js        # Logika: state machine kalkulator, keyboard, edge case
├── README.md
└── .gitignore
```
