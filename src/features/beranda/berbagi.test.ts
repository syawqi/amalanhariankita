import { bagikanTeks } from './berbagi'

function pasang(nama: 'share' | 'clipboard', nilai: unknown) {
  Object.defineProperty(navigator, nama, { value: nilai, configurable: true })
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'share')
  Reflect.deleteProperty(navigator, 'clipboard')
})

it('uses the share sheet when there is one', async () => {
  const share = vi.fn().mockResolvedValue(undefined)
  pasang('share', share)
  expect(await bagikanTeks('isi')).toBe('dibagikan')
  expect(share).toHaveBeenCalledWith({ text: 'isi' })
})

it('treats closing the share sheet as nothing happening', async () => {
  const writeText = vi.fn()
  pasang('share', vi.fn().mockRejectedValue(new DOMException('dibatalkan', 'AbortError')))
  pasang('clipboard', { writeText })
  expect(await bagikanTeks('isi')).toBe('batal')
  expect(writeText).not.toHaveBeenCalled()
})

it('copies the text when sharing fails for another reason', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  pasang('share', vi.fn().mockRejectedValue(new DOMException('ditolak', 'NotAllowedError')))
  pasang('clipboard', { writeText })
  expect(await bagikanTeks('isi')).toBe('disalin')
  expect(writeText).toHaveBeenCalledWith('isi')
})

it('reports failure when the clipboard refuses', async () => {
  pasang('clipboard', { writeText: vi.fn().mockRejectedValue(new DOMException('ditolak', 'NotAllowedError')) })
  expect(await bagikanTeks('isi')).toBe('gagal')
})

it('reports failure when there is neither a share sheet nor a clipboard', async () => {
  expect(await bagikanTeks('isi')).toBe('gagal')
})
