import { lawanTema, useTema } from '../lib/tema'
import { Ikon } from './Ikon'

/** Header switch between light and dark; the icon shows the theme on screen now. */
export function TombolTema() {
  const { tema, gantiTema } = useTema()
  return (
    <button type="button" className="kontrol-kepala" aria-label={`Tema: ${tema}. Ganti ke ${lawanTema(tema)}.`} onClick={gantiTema}>
      <Ikon nama={tema === 'terang' ? 'matahari' : 'bulan'} ukuran={20} />
      <span>Tema</span>
    </button>
  )
}
