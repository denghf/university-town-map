import { lanPlans } from './lanPlan.js'
import { architect } from './collegeShell.js'
import { lanBridge } from './lanGallery.js'
import { lanPodium } from './lanPodium.js'
import { lanOuter } from './lanOuter.js'
import { lanInside } from './lanInside.js'

export function lan(kit, q) {
  if (q.id === 'lan-1-link') {
    lanBridge(kit, q)
    return true
  }
  const v = lanPlans.find((v) => v.layout?.id === q.id)
  if (!v) return false
  const g = architect(kit, q, v.frame)
  if (v.layout.key === 'annex') lanPodium(g, v)
  else {
    lanOuter(g, v)
    lanInside(g, v)
  }
  g.commit()
  return true
}
