// The overview is a drawing of the same game survey, with north up.
// No online tiles or independent projection. One SVG unit is one game metre.
import survey from '../../../data/sysu.json' with { type: 'json' }
const { round } = Math
export const bounds = [-1380, -4380, 1530, 1840]
export function percent(x, z) {
  return [((x - bounds[0]) * 100) / bounds[2], ((z - bounds[1]) * 100) / bounds[3]].map((q) => +q.toFixed(3))
}
const points = (ps) => ps.map(([x, z]) => round(x * 2) * 0.5 + ',' + round(z * 2) * 0.5).join(' ')
function outline(q) {
  return [q.p, ...(q.holes || [])].map((p) => 'M' + points(p) + 'Z').join('')
}
function shapes(rows, fill, options = '') {
  if (!rows.length) return ''
  return (
    '<g fill="' +
    fill +
    '" fill-rule="evenodd" ' +
    options +
    '>' +
    rows.map((q) => '<path d="' + outline(q) + '"/>').join('') +
    '</g>'
  )
}
function paths(rows, color, ratio = 1) {
  return (
    '<g fill="none" stroke="' +
    color +
    '" stroke-linecap="round" stroke-linejoin="round">' +
    rows
      .map(
        (q) => '<path d="M' + points(q.p) + '" stroke-width="' + Math.max(2, ratio * q.w).toFixed(1) + '"/>'
      )
      .join('') +
    '</g>'
  )
}
export function plate() {
  const s = survey
  const build = s.buildings.filter((p) => p.kind !== 'link' && p.kind !== 'works')
  const trees = s.trees
    .filter((p, i) => p[3] > 6 || i % 5 === 0)
    .map(([x, z, , h]) => 'M' + Math.round(x) + ',' + Math.round(z) + 'h.1')
    .join('')
  const tracks = s.tracks
    .map(
      ({ c: [x, z] }) =>
        '<rect x="' +
        (x - 33) +
        '" y="' +
        (z - 55) +
        '" width="66" height="110" rx="28" fill="#a9c998"/><path d="M' +
        (x - 28) +
        ' ' +
        z +
        'h56" stroke="#f5f2d7" stroke-width="2"/>'
    )
    .join('')
  return (
    '<svg class="plan" viewBox="' +
    bounds.join(' ') +
    '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<defs><pattern id="paper" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M0 100V0H100" fill="none" stroke="#939f8c" stroke-opacity=".26" stroke-width="2"/></pattern></defs>' +
    '<rect x="-1380" y="-4380" width="1530" height="1840" fill="url(#paper)"/>' +
    shapes(s.outline, '#d8e3bd', 'stroke="#9ebb9b" stroke-linejoin="round" stroke-width="4"') +
    shapes(s.lawns, '#b7d398') +
    shapes(s.water, '#82b9be', 'stroke="#639f9e" stroke-width="3"') +
    shapes(s.pavement, '#fff4d8') +
    shapes(s.asphalt, '#fffef6', 'stroke="#c8cfb6" stroke-width="1.5"') +
    paths(s.walks, '#fdfbea', 1.13) +
    shapes(s.bridges, '#f3e3c4') +
    shapes(s.tracks, '#ce8467') +
    tracks +
    shapes(s.courts, '#70a395', 'stroke="#f1f6de" stroke-width="2"') +
    paths([{ p: s.skywalk, w: 5.67 }], '#b1a485', 1.42) +
    shapes(s.buildings, '#526649', 'transform="translate(-5 8)" opacity=".34"') +
    shapes(
      s.buildings.filter((p) => p.kind === 'link'),
      '#aea288'
    ) +
    shapes(
      s.buildings.filter((p) => p.kind === 'works'),
      '#b7bbaa',
      'stroke="#879184" stroke-width="1.5" stroke-dasharray="5 6"'
    ) +
    shapes(build, '#e3b696', 'stroke="#b37a5e" stroke-width="1.8" stroke-linejoin="round"') +
    '<path stroke="#60946f" stroke-width="9.2" opacity=".72" stroke-linecap="round" fill="none" d="' +
    trees +
    '"/>' +
    '<path d="M-1312 -2705h201m-201 -11v22m201 -22v22m-101 -13v13" fill="none" stroke="#335745" stroke-width="5"/><text x="-1316" y="-2730" font-size="39" fill="#335745">200 m</text>' +
    '<g transform="translate(-1278,-4237)" fill="#254b45"><path d="M0 -42L-28 47L0 25L28 47Z"/><text text-anchor="middle" y="-67" font-size="43" font-weight="bold">N</text></g>' +
    '</svg>'
  )
}
