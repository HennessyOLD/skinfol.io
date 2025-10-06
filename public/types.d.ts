// types.d.ts

export {}

declare global {
  interface Window {
    yaContextCb: Array<() => void>
  }
}
