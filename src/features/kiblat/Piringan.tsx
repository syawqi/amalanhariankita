import { useState } from 'react'
import { putarTerdekat } from './sudut'

const TITIK = [
  { huruf: 'U', derajat: 0 },
  { huruf: 'T', derajat: 90 },
  { huruf: 'S', derajat: 180 },
  { huruf: 'B', derajat: 270 },
]

/** The ring turns so its north mark follows real north; the qibla mark rides on the ring, so it sits at the top when the phone faces the qibla. */
export function Piringan({ kiblat, arah }: { kiblat: number; arah: number }) {
  const [putaran, setPutaran] = useState(-arah)
  const sasaran = putarTerdekat(putaran, -arah)
  if (sasaran !== putaran) setPutaran(sasaran)

  return (
    <svg className="piringan" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <g className="piringan-cincin" style={{ transform: `rotate(${sasaran}deg)` }}>
        <circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeWidth="1.75" />
        {TITIK.map(({ huruf, derajat }) => (
          <g key={huruf} transform={`rotate(${derajat} 100 100)`}>
            <path d="M100 12v10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            <text x="100" y="42" textAnchor="middle" fontSize="16" fontWeight="700" fill="currentColor">
              {huruf}
            </text>
          </g>
        ))}
        <g transform={`rotate(${kiblat} 100 100)`} className="piringan-kiblat">
          <path d="M100 100V30" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <rect x="92" y="14" width="16" height="16" rx="2" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.75" />
        </g>
      </g>
      <path className="piringan-penunjuk" d="M100 2l7 11h-14z" fill="currentColor" />
      <circle cx="100" cy="100" r="4" fill="currentColor" />
    </svg>
  )
}
