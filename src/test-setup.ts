import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'

// jsdom does not implement media playback; the reader pauses and unloads its audio when it closes.
HTMLMediaElement.prototype.pause = () => {}
HTMLMediaElement.prototype.load = () => {}

beforeEach(() => {
  window.location.hash = ''
})

afterEach(() => {
  cleanup()
})
