# NaviJam

Aplikasi Android yang menampilkan petunjuk belokan Google Maps di Redmi Watch 4.

Google Maps di ponsel menghitung rute. NaviJam membaca notifikasi navigasinya, lalu mengirim
notifikasi singkat seperti `KIRI 200 m` yang diteruskan Mi Fitness ke jam. Tidak ada yang dipasang di jam.

## Memasang

1. Pasang `NaviJam.apk` di ponsel Android 8 atau lebih baru.
2. Di NaviJam, tekan **Beri akses notifikasi** dan nyalakan NaviJam. Kalau tombolnya abu-abu
   (Android 13+), tekan **Buka info aplikasi**, lalu menu tiga titik, lalu **Izinkan setelan terbatas**.
3. Izinkan NaviJam mengirim notifikasi.
4. Di Mi Fitness, buka pengaturan notifikasi aplikasi untuk jam dan nyalakan NaviJam.
5. Tekan **Kirim tes ke jam** dan kunci layar ponsel.

Di ponsel Xiaomi, nyalakan juga **Mulai otomatis** dan pilih baterai **Tanpa pembatasan** untuk
NaviJam dan Mi Fitness.

## Kapan jam bergetar

Saat petunjuk berganti, lalu saat jarak ke belokan melewati 1 km, 500 m, 200 m, dan 50 m.
Tanda tanya, misalnya `KIRI? 200 m`, berarti arahnya ditebak dari gambar panah karena Maps tidak
menuliskannya.

## Batasan

- Ponsel harus ikut dibawa dan tersambung ke jam. Jam tidak menampilkan peta.
- Google bisa mengubah susunan notifikasi Maps sewaktu-waktu. Tombol **Salin data mentah Maps**
  mengambil teks aslinya untuk memperbaiki pembacaannya.

NaviJam tidak meminta izin internet, jadi tidak bisa mengirim data ke server mana pun.

## Membuat APK

`./build.sh` menjalankan tes dan menghasilkan `build/NaviJam.apk`. Kebutuhannya ada di awal skrip.
Kunci tanda tangan dibuat di `build/navijam.keystore` dan tidak ikut di repositori. Kalau kuncinya
berbeda dari APK yang sudah terpasang, hapus dulu aplikasi lama dari ponsel.
