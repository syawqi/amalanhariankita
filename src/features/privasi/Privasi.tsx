import { Link } from 'react-router-dom'
import { AKUN_INSTAGRAM, TEKS_INSTAGRAM, URL_INSTAGRAM } from '../../lib/instagram'
import { TautanLuar } from '../../ui/TautanLuar'

export function Privasi() {
  return (
    <div className="halaman-teks">
      <h1>Kebijakan privasi</h1>

      <section>
        <h2>Ringkasnya</h2>
        <p>
          Amalan Harian Kita tidak memakai akun, iklan, analitik, atau skrip pelacak. Aplikasi ini tidak meminta nama,
          nomor telepon, atau surel Anda, dan tidak memakai cookie.
        </p>
        <p>
          Pengaturan dan catatan Anda tersimpan di perangkat Anda sendiri. Huruf dan semua skrip dimuat dari situs ini,
          bukan dari pihak lain.
        </p>
      </section>

      <section>
        <h2>Yang disimpan di perangkat Anda</h2>
        <p>Hanya hal berikut, dan hanya di perangkat Anda:</p>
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
          <li>
            Teks Al-Qur&apos;an untuk dibaca tanpa internet: surah yang pernah Anda buka, atau semua 114 surah bila Anda
            menekan &quot;Unduh untuk luring&quot; (sekitar 3,4 MB).
          </li>
          <li>Berkas aplikasi (halaman, skrip, huruf, dan ikon), supaya aplikasi bisa dibuka tanpa internet.</li>
        </ul>
        <p>Semua itu tidak dikirim ke mana pun.</p>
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
          Permintaan jaringan dari aplikasi hanya ke dua alamat yang disebut di bawah, dan alamatnya tidak memuat lokasi
          Anda. Alamat permintaan suara hanya berisi nomor surah dan ayat.
        </p>
        <p>
          Anda boleh menolak izin lokasi dan memilih kota dari daftar. Arah kiblat memakai sensor arah perangkat; hasil
          bacaannya tidak disimpan dan tidak dikirim.
        </p>
      </section>

      <section>
        <h2>Yang terhubung ke internet</h2>
        <p>Aplikasi ini menghubungi dua alamat:</p>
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
        </ul>
        <p>Aplikasi tidak membuat permintaan ke alamat lain.</p>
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
          Aplikasi ini tidak mengumpulkan data dari siapa pun, termasuk anak-anak. Yang tersimpan hanya di perangkat
          pengguna.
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
