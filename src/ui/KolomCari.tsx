import { forwardRef, useId } from 'react'

type Props = {
  label: string
  nilai: string
  onUbah(nilai: string): void
  bantuan?: string
}

export const KolomCari = forwardRef<HTMLInputElement, Props>(function KolomCari({ label, nilai, onUbah, bantuan }, ref) {
  const id = useId()
  return (
    <div className="kolom-cari">
      <label htmlFor={id}>{label}</label>
      <input
        ref={ref}
        id={id}
        type="search"
        value={nilai}
        onChange={(e) => onUbah(e.target.value)}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={bantuan ? `${id}-bantu` : undefined}
      />
      {bantuan && (
        <p id={`${id}-bantu`} className="bantuan">
          {bantuan}
        </p>
      )}
    </div>
  )
})
