// One shared survey for the pedestrian, vehicle, cartography and scenery
// layers. Retain the original flight routes and their own altitude grid.
import core from '../../data/island.json' with { type: 'json' }
import { edgeWater, edgeTrees, edgeRoads, edgeBuildings, edgeBounds } from '../islandEdge.js'
export default {
  ...core,
  bounds: edgeBounds,
  water: core.water.concat(edgeWater),
  roads: core.roads.concat(edgeRoads),
  buildings: core.buildings.concat(edgeBuildings),
  edgeTrees,
}
