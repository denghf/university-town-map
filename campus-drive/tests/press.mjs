import { pressRooms } from '../src/sysu/mediaPlan.js'
import { continuous } from './continuous.mjs'
await continuous('press', '筱园3号', pressRooms, [pressRooms[0], pressRooms.at(-2)])
