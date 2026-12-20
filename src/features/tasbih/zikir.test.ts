import { zikirSah } from './zikir'

const SAH = { id: 'a', kelompok: 'zikir', judul: 'Judul', arab: '[arab]', latin: 'a', arti: 'arti', sumber: 'sumber', url: 'https://contoh.test', target: 100 }

describe('zikirSah', () => {
  it('accepts a full entry with or without a target', () => {
    expect(zikirSah(SAH)).toBe(true)
    expect(zikirSah({ ...SAH, target: null })).toBe(true)
  })

  it.each([
    ['not an object', 'teks'],
    ['null', null],
    ['missing id', { ...SAH, id: undefined }],
    ['missing group', { ...SAH, kelompok: undefined }],
    ['unknown group', { ...SAH, kelompok: 'lain' }],
    ['blank title', { ...SAH, judul: ' ' }],
    ['blank latin', { ...SAH, latin: '  ' }],
    ['numeric url', { ...SAH, url: 5 }],
    ['zero target', { ...SAH, target: 0 }],
    ['string target', { ...SAH, target: '100' }],
    ['undefined target', { ...SAH, target: undefined }],
  ])('rejects %s', (_nama, nilai) => {
    expect(zikirSah(nilai)).toBe(false)
  })
})
