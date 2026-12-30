import { browse, dir } from './browser.mjs'
import { take } from './views.mjs'
import { eastPathPosition } from '../src/sysu/campusLife.js'
import { trackPose } from '../src/world/campusRhythmMotion.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'

await browse({ width: 1188, height: 740, mode: 'walk', quality: 'high' }, async ({ page }) => {
  const summary = await page.evaluate(() => {
    const { runtime, world } = qa
    runtime.stop()
    const { motion } = world.inspect.pedestrians
    return {
      counts: motion.campusCounts,
      actors: motion.actors
        .filter((a) => a.east)
        .map((a) => ({
          guide: a.guide,
          bias: a.bias,
          runner: a.runner,
          len: a.len,
          x: a.x,
          z: a.z,
          straight: a.straight,
          radius: a.radius,
          riding: a.riding,
        })),
    }
  })
  const { counts, actors } = summary
  console.log('Campus population', counts, 'total', actors.length)
  assert.ok(counts.cycles >= 25 && counts.runners === 12 && actors.length > 200)
  let walking = 0,
    bike = 0,
    runs = 0
  const probes = []
  for (const a of actors)
    for (let d = 0; d < a.len; d += 0.53) {
      if (a.runner) {
        a.route = d
        trackPose(a)
        probes.push([a.trackX, a.trackZ, 0.26, 'track'])
        runs++
      } else {
        const [x, z] = eastPathPosition(a.guide, d, 0.516 * a.bias)
        probes.push([x, z, a.riding ? 0.39 : 0.268, a.guide.id])
        if (a.riding) bike++
        else walking++
      }
    }
  const invalid = []
  for (let i = 0; i < probes.length; i += 18000)
    invalid.push(
      ...(await page.evaluate(
        (pts) => {
          const errs = []
          for (const [x, z, r, id] of pts) {
            const name = qa.solid.at(x, z, r)
            if (name || qa.walk.ground(x, z, 0) === null) errs.push([x, z, id, name])
          }
          return errs
        },
        probes.slice(i, i + 18000)
      ))
    )
  console.log(
    'Sampled',
    walking,
    'walk points',
    bike,
    'cycle points',
    runs,
    'track points',
    invalid.length,
    'blocked',
    invalid.slice(0, 3)
  )
  const report = await page.evaluate(() => {
    const { s, world, game } = qa
    const motion = world.inspect.pedestrians.motion
    const zones = [
      [-490.7, -4145],
      [-490, -3934],
      [-438, -3909],
      [-507, -3742],
      [-490, -3549],
      [-320, -3542],
      [-798, -3359],
      [-692, -3160],
      [-608, -3160],
      [-562, -2907],
      [-973, -3453],
      [-490, -4100],
      [-343, -3541],
      [-760, -3364],
      [-307, -3618],
    ]
    const modes = [],
      bad = [],
      list = {}
    let clock = 0
    for (const [hour, rain] of [
      [0, 0],
      [1, 0],
      [2, 0],
      [0, 1],
    ]) {
      world.daylight(hour)
      world.setWeather(rain)
      const nearby = new Set()
      let min = 999,
        max = 0,
        total = 0,
        walkers = 0,
        cycles = 0,
        athletes = 0
      for (const [x, z] of zones) {
        clock += 3.73
        Object.assign(s, { x, z, alt: 0, angle: 0, body: 0, speed: 0 })
        game.refresh()
        for (let j = 0; j < 240; j++) {
          clock += 1 / 30
          const neighbours = motion.sample(x, z, clock, true, s).filter((a) => a.east)
          if (j === 34) {
            min = Math.min(min, neighbours.length)
            max = Math.max(max, neighbours.length)
            total += neighbours.length
          }
          for (const a of neighbours) {
            nearby.add(a)
            if (!Number.isFinite(a.px + a.pz + a.speed + a.dodge + a.phase)) throw Error('Actor is invalid')
            if (a.runner) athletes++
            else if (a.riding) cycles++
            else walkers++
            if (j % 6 === 0) {
              const hit = qa.solid.at(a.px, a.pz, a.riding ? 0.283 : 0.198)
              if (hit && bad.length < 60) bad.push({ px: a.px, pz: a.pz, route: a.guide?.id, hit })
            }
            if (!rain && j % 30 === 9 && hour === 0) {
              const type = a.runner ? 'jogger' : a.riding ? 'cyclist' : a.bias ? 'friends' : 'student'
              if (!list[type] && a.d2 < 46 ** 2 && a.t > 0.12 && a.t < 0.86) {
                const left = type === 'jogger' ? 5.31 : 3.28,
                  along = type === 'jogger' ? 7.43 : 5.47
                const u = a.px + left * a.cs + along * a.sn,
                  v = a.pz - left * a.sn + along * a.cs
                if (!qa.solid.at(u, v, 0.5))
                  list[type] = { x: u, z: v, tx: a.px, tz: a.pz, clock, id: a.guide?.id, anchor: [x, z] }
              }
            }
          }
        }
      }
      modes.push({ hour, rain, min, max, total, unique: nearby.size, walkers, cycles, athletes })
    }
    return { modes, list, bad }
  })
  const { modes, list, bad } = report
  console.log(
    'Day / dusk / night / rain',
    modes.map((q) => [q.min, q.max, q.total, q.unique, q.athletes]),
    'hits',
    bad.length,
    bad.slice(0, 3)
  )
  fs.writeFileSync(
    '.cache/population.json',
    JSON.stringify({ counts, probes: probes.length, modes, list, bad, invalid })
  )
  for (const [id, { x, z, tx, tz, clock, anchor }] of Object.entries(list)) {
    for (const rain of id === 'friends' ? [0, 1] : [0]) {
      await page.evaluate(
        ({ clock, anchor, rain }) => {
          const { world, s } = qa
          world.daylight(0)
          world.setWeather(rain)
          world.inspect.pedestrians.motion.sample(...anchor, clock, true, s)
        },
        { clock, anchor, rain }
      )
      await take(
        page,
        [id, [x, 1.62, z], [tx, 1.13, tz], 39, false, null, 0, rain],
        dir + '/life-' + id + (rain ? '-rain' : '') + '.jpg'
      )
    }
  }
  assert.equal(invalid.length, 0)
  assert.equal(bad.length, 0)
  assert(modes[2].total < modes[0].total && modes[1].athletes > modes[0].athletes)
  assert(modes[2].athletes === 0 && modes[3].athletes === 0)
  assert.equal(Object.keys(list).length, 4)
})
