import { useState } from 'react'
import { Link } from 'react-router-dom'
import { analitikHidup, aturAnalitik } from '../../lib/analitik'
import { AKUN_INSTAGRAM, TEKS_INSTAGRAM, URL_INSTAGRAM } from '../../lib/instagram'
import { TautanLuar } from '../../ui/TautanLuar'

function SakelarDataPemakaian() {
  const [hidup, setHidup] = useState(analitikHidup)

  function balik() {
    aturAnalitik(!hidup)
    setHidup(!hidup)
  }

  return (
    <button type="button" className="tombol-kecil" aria-pressed={hidup} onClick={balik}>
      Kirim data pemakaian: {hidup ? 'hidup' : 'mati'}
    </button>
  )
}

export function Privasi() {
  return (
    <div className="halaman-teks">
      <h1>Kebijakan privasi</h1>

      <section>
        <h2>Ringkasnya</h2>
        <p>
          Amalan Harian Kita tidak memakai akun atau iklan. Aplikasi ini tidak meminta nama, nomor telepon, atau surel
          Anda.
        </p>
        <p>
          Aplikasi mengirim data pemakaian tanpa nama Anda ke Google Analytics (Firebase) untuk mengetahui fitur mana
          yang dipakai. Pengiriman itu bisa dimatikan di bagian Data pemakaian di bawah.
        </p>
        <p>
          Pengaturan dan catatan Anda tersimpan di perangkat Anda sendiri. Huruf dan skrip aplikasi dimuat dari situs
          ini. Skrip Google Analytics dimuat dari server Google, hanya selama pengiriman data pemakaian hidup.
        </p>
      </section>

      <section>
        <h2>Data pemakaian</h2>
        <p>Selama pilihan di bawah hidup, aplikasi mengirim catatan berikut:</p>
        <ul className="daftar-teks">
          <li>Halaman yang dibuka, dengan alamat dan judulnya, misalnya surah atau doa yang sedang dibuka.</li>
          <li>Saat Anda menyimpan bacaan atau surah ke amalan, dan ke daftar pagi atau petang.</li>
          <li>Saat Anda mencentang amalan.</li>
          <li>Saat Anda memutar suara ayat.</li>
          <li>Saat aplikasi dipasang.</li>
        </ul>
        <p>
          Google Analytics juga mencatat sendiri jenis perangkat dan peramban, bahasa dan ukuran layar perangkat, alamat
          halaman yang Anda buka sebelumnya, bila ada, perkiraan negara atau kota dari alamat IP, dan pengenal acak yang
          disimpan di perangkat ini. Ia juga mencatat kapan dan berapa lama aplikasi dipakai: kunjungan pertama, awal
          tiap kunjungan, dan lamanya aplikasi aktif.
        </p>
        <p>
          Yang tidak dikirim: lokasi untuk jadwal salat dan kiblat, daftar amalan itu sendiri, bookmark, dan apa pun yang
          Anda ketik. Tetapi karena halaman yang dibuka dan saat Anda menyimpan ikut dicatat, apa yang Anda simpan bisa
          disimpulkan.
        </p>
        <p>Penerimanya Google. Kami memakai catatan itu hanya untuk memutuskan apa yang perlu diperbaiki.</p>
        <SakelarDataPemakaian />
        <p>
          Pilihan ini disimpan di perangkat ini dan berlaku saat itu juga. Bila peramban Anda mengirim sinyal Do Not
          Track atau Global Privacy Control, data pemakaian tidak dikirim walaupun pilihan ini hidup.
        </p>
      </section>

      <section>
        <h2>Yang disimpan di perangkat Anda</h2>
        <p>Aplikasi menyimpan hal berikut di perangkat Anda:</p>
        <ul className="daftar-teks">
          <li>
            Lokasi yang Anda pilih: nama kota atau &quot;Lokasi saya&quot;, garis lintang, garis bujur, dan zona waktu.
            Dari GPS, koordinat dibulatkan sampai empat angka di belakang koma (sekitar 11 meter). Dari daftar kota,
            yang tersimpan koordinat kota itu, bukan posisi Anda.
          </li>
          <li>Nomor surah dan ayat terakhir yang Anda baca.</li>
          <li>Penanda ayat yang Anda buat.</li>
          <li>Daftar amalan pagi dan petang yang Anda simpan.</li>
          <li>Centang amalan yang sudah dibaca hari ini, beserta tanggalnya.</li>
          <li>Pilihan tampilan bacaan Qur&apos;an: tampilkan Latin, tampilkan terjemahan, dan ukuran huruf Arab.</li>
          <li>Hitungan tasbih untuk tiap bacaan beserta tanggalnya, dan bacaan tasbih terakhir yang Anda pakai.</li>
          <li>Tema terang atau gelap, bila Anda memilihnya sendiri.</li>
          <li>Pilihan menutup ajakan memasang aplikasi.</li>
          <li>Pilihan mengirim data pemakaian, bila Anda pernah mengubahnya.</li>
          <li>
            Teks Al-Qur&apos;an untuk dibaca tanpa internet: surah yang pernah Anda buka, atau semua 114 surah bila Anda
            menekan &quot;Unduh untuk luring&quot; (sekitar 3,4 MB).
          </li>
          <li>Berkas aplikasi (halaman, skrip, huruf, dan ikon), supaya aplikasi bisa dibuka tanpa internet.</li>
        </ul>
        <p>Daftar itu sendiri tidak dikirim. Halaman yang Anda buka tercatat seperti dijelaskan di Data pemakaian.</p>
        <p>
          Selain itu, bila data pemakaian hidup, peramban menyimpan cookie dan pengenal acak milik Google Analytics dan
          Firebase (cookie bernama _ga dan _ga_ diikuti kode aplikasi, serta basis data Firebase di penyimpanan
          peramban). Pengenal itu ikut dikirim ke Google bersama data pemakaian. Mematikan pengiriman tidak menghapus
          yang sudah tersimpan.
        </p>
        <p>
          Untuk menghapus semuanya, hapus data situs amalanhariankita.web.app di pengaturan peramban.
        </p>
        <p>
          Sebagian bisa dihapus dari dalam aplikasi: tombol Ulang di Tasbih mengembalikan hitungan satu bacaan ke nol,
          tombol Bookmark di ayat mencabut penandanya, dan tombol Lepas di Amalan saya, atau tombol Pagi dan Petang di halaman
          bacaan, mengeluarkan bacaan dari daftar. Tidak ada tombol untuk menghapus semuanya sekaligus.
        </p>
      </section>

      <section>
        <h2>Lokasi</h2>
        <p>
          Lokasi dipakai hanya untuk menghitung waktu salat dan arah kiblat di perangkat Anda. Koordinat tidak pernah
          dikirim ke server mana pun.
        </p>
        <p>
          Aplikasi tidak memasukkan lokasi Anda ke dalam permintaan jaringan. Alamat permintaan suara hanya berisi nomor
          surah dan ayat. Perkiraan negara atau kota di Google Analytics berasal dari alamat IP, bukan dari lokasi yang
          Anda pilih atau dari GPS.
        </p>
        <p>
          Anda boleh menolak izin lokasi dan memilih kota dari daftar. Arah kiblat memakai sensor arah perangkat; hasil
          bacaannya tidak disimpan dan tidak dikirim.
        </p>
      </section>

      <section>
        <h2>Yang terhubung ke internet</h2>
        <p>Aplikasi ini menghubungi alamat berikut:</p>
        <ul className="daftar-teks">
          <li>
            <strong>amalanhariankita.web.app</strong> menyajikan berkas aplikasi dan teks surah. Situs ini berjalan di
            Firebase Hosting milik Google. Peramban Anda juga memeriksa dari sana apakah ada versi baru. Seperti server
            web pada umumnya, server itu menerima alamat IP perangkat Anda dan dapat mencatat permintaan.
          </li>
          <li>
            <strong>verses.quran.com</strong>, server Quran Foundation, memberi suara ayat. Aplikasi menghubunginya
            hanya saat Anda menekan tombol putar; selama satu ayat diputar, ayat berikutnya ikut diambil lebih dulu.
            Server itu menerima alamat IP perangkat Anda dan tahu surah serta ayat yang diminta. Aplikasi tidak
            menyimpan berkas suara.
          </li>
          <li>
            <strong>Server Google Analytics dan Firebase</strong>, hanya selama data pemakaian hidup. Aplikasi memuat
            skrip dari www.googletagmanager.com, mendaftarkan pengenal acak di firebaseinstallations.googleapis.com,
            mengambil pengaturan dari firebase.googleapis.com, lalu skrip itu mengirim data pemakaian ke server Google
            Analytics, misalnya www.google-analytics.com. Server itu menerima alamat IP perangkat Anda.
          </li>
        </ul>
        <p>
          Hanya tautan yang Anda buka sendiri: aplikasi tidak menghubungi situs di bawah ini. Situs itu baru dihubungi
          bila Anda mengetuk tautannya, dan terbuka di tab baru.
        </p>
        <ul className="daftar-teks">
          <li>
            Instagram akun kami: <TautanLuar href={URL_INSTAGRAM}>{TEKS_INSTAGRAM}</TautanLuar>.
          </li>
          <li>
            Sumber teks, kredit, dan pustaka: quran.nu.or.id, hadits.nu.or.id, jabar.nu.or.id, quran.kemenag.go.id, quran.foundation,
            quran.com, github.com, dan wikidata.org. Daftarnya ada di <Link to="/tentang">Kredit dan sumber</Link>.
          </li>
        </ul>
        <p>
          Tombol Bagikan di Beranda menyerahkan teks ayat ke menu bagikan perangkat Anda, atau menyalinnya bila
          perangkat tidak punya menu itu. Aplikasi sendiri tidak mengirim teks itu ke mana pun.
        </p>
      </section>

      <section>
        <h2>Anak-anak</h2>
        <p>
          Aplikasi ini tidak meminta data diri dari siapa pun, termasuk anak-anak. Data pemakaian dikirim dari setiap
          perangkat selama pilihannya hidup. Orang tua bisa mematikannya di bagian Data pemakaian.
        </p>
      </section>

      <section>
        <h2>Perubahan</h2>
        <p>Berlaku sejak 1 Januari 2027.</p>
        <p>Bila isinya berubah, kebijakan ini diperbarui di halaman ini dan tanggal di atas diganti.</p>
      </section>

      <section>
        <h2>Kontak</h2>
        <p>
          Pertanyaan tentang privasi bisa dikirim lewat Instagram{' '}
          <TautanLuar href={URL_INSTAGRAM}>{AKUN_INSTAGRAM}</TautanLuar>.
        </p>
      </section>
    </div>
  )
}
