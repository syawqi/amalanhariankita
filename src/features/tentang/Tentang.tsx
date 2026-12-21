import { Link } from 'react-router-dom'
import { CATATAN_SELISIH_JADWAL } from '../../lib/catatan-jadwal'
import { AKUN_INSTAGRAM, URL_INSTAGRAM } from '../../lib/instagram'
import { KREDIT_AUDIO, KREDIT_TEKS_KEMENAG } from '../../lib/kredit'
import { VERSI_APLIKASI } from '../../lib/versi'
import { TautanLuar } from '../../ui/TautanLuar'
import { semuaBacaan } from '../doa/bacaan'
import { ID_DOA_ORANG_TUA, NAMA_PERSEMBAHAN } from './persembahan'
import './tentang.css'

const LISENSI_KARLA = `${import.meta.env.BASE_URL}fonts/OFL-Karla.txt`
const LISENSI_SCHEHERAZADE = `${import.meta.env.BASE_URL}fonts/OFL-ScheherazadeNew.txt`

export function Tentang() {
  return (
    <div className="tentang halaman-teks">
      <h1>Kredit dan sumber</h1>

      <section className="persembahan">
        <h2>Persembahan</h2>
        <p>Aplikasi ini dipersembahkan untuk almarhum dan almarhumah:</p>
        <ul className="persembahan-nama" aria-label="Nama yang didoakan">
          {NAMA_PERSEMBAHAN.map((nama) => (
            <li key={nama}>{nama}</li>
          ))}
        </ul>
        <p>serta kaum muslimin dan muslimat yang telah mendahului kita.</p>
        <p>
          Semoga Allah mengampuni mereka, merahmati mereka, melapangkan kubur mereka, dan menempatkan mereka di tempat
          terbaik di sisi-Nya.
        </p>
        <p>Semoga setiap bacaan di aplikasi ini menjadi kebaikan bagi mereka.</p>
        {semuaBacaan.some((b) => b.id === ID_DOA_ORANG_TUA) && (
          <p className="persembahan-doa">
            <Link to={`/doa/${ID_DOA_ORANG_TUA}`}>Doa untuk kedua orang tua</Link>
          </p>
        )}
      </section>

      <p>
        Halaman ini menyebut asal setiap bahan di aplikasi. Bila ada teks yang keliru, kabari lewat Instagram{' '}
        <TautanLuar href={URL_INSTAGRAM}>{AKUN_INSTAGRAM}</TautanLuar>.
      </p>

      <h2>Al-Qur'an</h2>
      <p>{KREDIT_TEKS_KEMENAG}.</p>
      <p>
        Data diambil dari salinan di repositori pihak ketiga,{' '}
        <TautanLuar href="https://github.com/dyazincahya/quran-json-kemenag">dyazincahya/quran-json-kemenag</TautanLuar>
        , yang menyalinnya dari <TautanLuar href="https://quran.kemenag.go.id/">quran.kemenag.go.id</TautanLuar>. Repositori itu
        tidak mencantumkan lisensi. Izin tertulis dari LPMQ belum ada.
      </p>
      <p>
        Teks tidak diubah: disalin oleh skrip tanpa pengetikan atau penyuntingan. Saat ditampilkan, aplikasi hanya membuang
        spasi di tepi teks. Aplikasi tidak menghubungi server Kemenag.
      </p>

      <h2>Audio</h2>
      <p>{KREDIT_AUDIO}</p>
      <p>
        Suara diputar langsung dari verses.quran.com saat Anda menekan tombol putar. Berkas suara tidak disimpan di aplikasi.
        Lihat <TautanLuar href="https://quran.foundation/">Quran Foundation</TautanLuar> dan{' '}
        <TautanLuar href="https://quran.com/">Quran.com</TautanLuar>.
      </p>

      <h2>Doa, zikir, dan sholawat</h2>
      <p>
        Doa, zikir, dan sholawat di menu Doa disalin dari NU Online,{' '}
        <TautanLuar href="https://quran.nu.or.id/">quran.nu.or.id</TautanLuar>. Setiap bacaan menautkan halaman sumbernya
        sendiri dan menyebut asal teks yang ditulis di halaman itu. Teks disalin oleh skrip, tidak diketik ulang.
      </p>
      <p>Ayat pilihan di menu Doa diambil dari data Qur'an Kemenag di atas.</p>

      <h2>Konten harian</h2>
      <p>
        Ayat, hadis, dan doa di Beranda dan Arsip berasal dari kartu dan reel akun Instagram{' '}
        <TautanLuar href={URL_INSTAGRAM}>{AKUN_INSTAGRAM}</TautanLuar>. Teks pada kartu disalin dari NU Online (
        <TautanLuar href="https://quran.nu.or.id/">quran.nu.or.id</TautanLuar> dan{' '}
        <TautanLuar href="https://hadits.nu.or.id/">hadits.nu.or.id</TautanLuar>); teks pada reel disalin dari data
        Qur'an Kemenag di atas.
      </p>

      <h2>Jadwal salat dan kiblat</h2>
      <p>
        Jadwal dihitung di perangkat Anda dengan pustaka{' '}
        <TautanLuar href="https://github.com/batoulapps/adhan-js">adhan</TautanLuar> (lisensi MIT). Aturannya: sudut Subuh
        20°, sudut Isya 18°, Asar menurut mazhab Syafi'i, ditambah ihtiyat 3 menit pada tiap waktu salat dan dikurangi 3
        menit pada waktu terbit. Imsak 10 menit sebelum Subuh.
      </p>
      <p>{CATATAN_SELISIH_JADWAL}</p>
      <p>
        Arah kiblat dihitung dari koordinat lokasi Anda ke Ka'bah. Lokasi tidak pernah dikirim keluar dari perangkat.
      </p>

      <h2>Daftar kota</h2>
      <p>
        Nama dan koordinat kota dan kabupaten berasal dari <TautanLuar href="https://www.wikidata.org/">Wikidata</TautanLuar>
        , berlisensi{' '}
        <TautanLuar href="https://www.wikidata.org/wiki/Wikidata:Licensing">CC0</TautanLuar>.
      </p>

      <h2>Huruf</h2>
      <p>
        Karla dan Scheherazade New, keduanya berlisensi SIL Open Font License 1.1. Teks lisensinya:{' '}
        <TautanLuar href={LISENSI_KARLA}>Karla</TautanLuar>,{' '}
        <TautanLuar href={LISENSI_SCHEHERAZADE}>Scheherazade New</TautanLuar>.
      </p>

      <h2>Ikon</h2>
      <p>Ikon digambar khusus untuk aplikasi ini.</p>

      <h2>Privasi</h2>
      <p>Aplikasi ini tidak memakai akun, iklan, analitik, atau pelacakan.</p>
      <p>
        Yang tersimpan hanya di perangkat Anda: pengaturan tampilan, penanda, ayat terakhir dibaca, hitungan tasbih,
        lokasi yang Anda pilih, pilihan menutup ajakan memasang aplikasi, serta berkas aplikasi dan surah yang Anda simpan
        untuk dibaca tanpa internet. Untuk menghapus semuanya, hapus data situs ini di pengaturan peramban.
      </p>

      <h2>Tanpa biaya</h2>
      <p>
        Aplikasi ini gratis dan nirlaba, untuk syiar Islam dan motivasi harian, rumah akun{' '}
        <TautanLuar href={URL_INSTAGRAM}>{AKUN_INSTAGRAM}</TautanLuar>. Saran dan koreksi bisa dikirim lewat Instagram itu.
      </p>

      <p className="tautan-privasi">
        <Link to="/privasi">Kebijakan privasi</Link>
      </p>

      <p className="versi-aplikasi">Versi {VERSI_APLIKASI}</p>
    </div>
  )
}
