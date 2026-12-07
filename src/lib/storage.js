// localStorage helpers — only for UI preferences (split size, auto-run, console open).
// Progress, code and notes are stored on the server (see src/lib/api.js).
const PREFIX = 'rmcp:';

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    if (value === undefined) localStorage.removeItem(PREFIX + key);
    else localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable – ignore */
  }
}

/** Collect progress saved by the old localStorage-only version, so it can be imported to the server once. */
export function takeLegacyData() {
  try {
    if (localStorage.getItem(PREFIX + 'migrated')) return null;
    const solved = load('done', []);
    const code = {};
    const notes = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const m = key?.match(/^rmcp:(code|notes):(\d+)$/);
      if (!m) continue;
      const value = load(`${m[1]}:${m[2]}`, null);
      if (m[1] === 'code' && value?.js != null) code[m[2]] = value;
      if (m[1] === 'notes' && value) notes[m[2]] = value;
    }
    if (!solved.length && !Object.keys(code).length && !Object.keys(notes).length) {
      localStorage.setItem(PREFIX + 'migrated', '1');
      return null;
    }
    return { solved, code, notes };
  } catch {
    return null;
  }
}

export function markLegacyMigrated() {
  try {
    localStorage.setItem(PREFIX + 'migrated', '1');
  } catch {
    /* ignore */
  }
}
