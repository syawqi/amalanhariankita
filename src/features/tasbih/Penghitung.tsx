import { useEffect, useRef, useState } from 'react'
import { Ikon } from '../../ui/Ikon'
import { useSiaranTenang } from './siaran'
import { adalahZikir, type PilihanTasbih } from './hitung'

const KELILING_CINCIN = 2 * Math.PI * 46

type Props = { zikir: PilihanTasbih; jumlah: number; onTambah(): void; onUlang(): void }

// A built-in count has no source, so its target is not credited to one.
function kalimatTarget(jumlah: number, target: number, dariSumber: boolean): string {
  if (jumlah >= target) return `Sudah ${jumlah} dari ${target}`
  return dariSumber ? `Target dari sumber: ${target} kali` : `Target: ${target} kali`
}

function Cincin({ jumlah, target }: { jumlah: number; target: number | null }) {
  const bagian = target === null ? 0 : Math.min(jumlah / target, 1)
  return (
    <svg className="cincin" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle className="cincin-jalur" cx="50" cy="50" r="46" />
      {target !== null && (
        <circle
          className="cincin-isi"
          cx="50"
          cy="50"
          r="46"
          strokeDasharray={KELILING_CINCIN}
          strokeDashoffset={KELILING_CINCIN * (1 - bagian)}
          data-tercapai={bagian === 1 || undefined}
        />
      )}
    </svg>
  )
}

export function Penghitung({ zikir, jumlah, onTambah, onUlang }: Props) {
  const { target } = zikir
  const tercapai = target !== null && jumlah >= target
  const tombolHitung = useRef<HTMLButtonElement>(null)
  const tombolBatal = useRef<HTMLButtonElement>(null)
  const [bertanya, setBertanya] = useState(false)

  const pesan = tercapai ? kalimatTarget(jumlah, target, adalahZikir(zikir)) : `Hitungan ${jumlah}`
  const diumumkan = useSiaranTenang(pesan, target !== null && jumlah === target)

  useEffect(() => {
    if (bertanya) tombolBatal.current?.focus()
  }, [bertanya])

  function selesaiBertanya(jadiUlang: boolean) {
    if (jadiUlang) onUlang()
    setBertanya(false)
    tombolHitung.current?.focus()
  }

  return (
    <section className="penghitung" aria-label="Penghitung">
      <div className="cincin-bingkai">
        <Cincin jumlah={jumlah} target={target} />
        <button ref={tombolHitung} type="button" className="tombol-hitung" aria-label={`Hitung, ${zikir.judul}`} onClick={onTambah}>
          <span className="angka" aria-hidden="true">
            {jumlah}
          </span>
        </button>
      </div>
      <p className="hanya-pembaca-layar" aria-live="polite" aria-atomic="true">
        {diumumkan}
      </p>
      {target !== null && <p className="target">{kalimatTarget(jumlah, target, adalahZikir(zikir))}</p>}

      {bertanya ? (
        <div className="konfirmasi" role="group" aria-label="Ulang hitungan">
          <p>Ulang hitungan dari nol?</p>
          <button type="button" className="tombol-utama" onClick={() => selesaiBertanya(true)}>
            Ya, ulang
          </button>
          <button ref={tombolBatal} type="button" className="tombol-garis" onClick={() => selesaiBertanya(false)}>
            Batal
          </button>
        </div>
      ) : (
        <button type="button" className="tombol-garis" disabled={jumlah === 0} onClick={() => setBertanya(true)}>
          <Ikon nama="ulang" ukuran={20} />
          Ulang
        </button>
      )}
    </section>
  )
}
