export const $ = (id) => document.getElementById(id)
export const svg = (path) =>
  '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  path +
  '</svg>'
export function write(id, v) {
  const el = $(id)
  if (el.textContent !== v) el.textContent = v
}
let toaster
export function tip(m, time = 2500) {
  clearTimeout(toaster)
  $('toast').textContent = m
  $('toast').classList.add('up')
  toaster = setTimeout(() => $('toast').classList.remove('up'), time)
}
