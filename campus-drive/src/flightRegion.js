// Flight bounds in local game coordinates, in metres.
export const flightLimits = { west: -3500, east: 2130, north: -4640, south: 1100 }
const { west, east, north, south } = flightLimits
export const rangeGap = (x, z) =>
  Math.hypot(Math.max(west - x, x - east, 0), Math.max(north - z, z - south, 0))
