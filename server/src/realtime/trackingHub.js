/**
 * Sends an accepted GPS report to browsers that are watching that route.
 * Socket.IO is attached when the local server starts. Tests can replace the sender.
 */

let broadcast = () => {}

export function setTrackingBroadcaster(next) {
  broadcast = typeof next === 'function' ? next : () => {}
}

export function publishLivePosition(position) {
  broadcast(position)
}
