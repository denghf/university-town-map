// These keys are part of the save format private to the University Town edition.
const PREFIX = 'university-town.1.'

export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key)) ?? fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    // Private browsing or a full quota must never interrupt the game.
    return false
  }
}

// Events are sent to other same-origin tabs. Pass the event value as well
// as re-reading storage so simultaneous writers can reconcile both records.
export function watch(key, receive) {
  globalThis.addEventListener?.('storage', (event) => {
    if (event.key !== PREFIX + key || event.newValue === null) return
    let value
    try {
      value = JSON.parse(event.newValue)
    } catch {
      return
    }
    receive(value)
  })
}
