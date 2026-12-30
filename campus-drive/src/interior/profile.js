// Metres. The mesh builder and walking / camera collision must agree on
// the stairwell, landing and exact number of treads.
// W and D are half-extents. From entry to landing the stairwell runs
// towards negative z, from Z to TOP, then LAND. R is its half-width.
// Each building supplies the stairwell centre X and floor height H.
export const W = 14.4,
  D = 9.6,
  Z = 1.8,
  TOP = -2.4,
  LAND = -4.8,
  R = 2.06
export const paint = 0xe9e6d9,
  steel = 0x718188,
  dark = 0x253541,
  trim = 0x5b544d,
  white = 0xfdfcf3

export const stepsPerFlight = (height) => Math.ceil(height / 2 / 0.173)
export const libraryAreas = ['读者服务', '校史馆', '新书借阅区', '中文图书', '自然科学', '自习区', '研修区']
function defaultLevels(kind, name) {
  if (kind === 'library') return libraryAreas.length
  if (kind === 'dorm') return 7
  if (kind === 'canteen') return 2
  if (/教学[一二]/.test(name)) return 5
  if (/大教室/.test(name)) return /^一/.test(name) ? 2 : 1
  return /工学|实验|理学/.test(name) ? 7 : 3
}

export function buildingProfile(kind, name, levelOverride) {
  const library = kind === 'library',
    dorm = kind === 'dorm',
    cafe = kind === 'canteen',
    school = kind === 'classroom'
  const levels = levelOverride || defaultLevels(kind, name)
  const apartment = dorm && /公寓/.test(name),
    laboratory = school && /工学|理学|科技|实验/.test(name)
  const smart = school && /教学六|教6/.test(name),
    study = school && /教学一|教学四/.test(name)
  const H = dorm ? 3.28 : library ? 4.7 : cafe ? 4.5 : 4.25,
    X = library ? -5.6 : 0

  return { kind, name, levels, H, X, library, dorm, cafe, school, apartment, laboratory, smart, study }
}
