const prefix = 'lecture-studio.session.';

export function readTabSession(name) {
  try {
    return JSON.parse(sessionStorage.getItem(prefix + name));
  } catch {
    return null;
  }
}

export function writeTabSession(name, value) {
  try {
    sessionStorage.setItem(prefix + name, JSON.stringify(value));
  } catch {
    // Playback and editing still work if browser storage is unavailable.
  }
}
