const STORAGE_KEY = 'dashboard:lastValues';

function readCache() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function writeCache(cache) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch (e) {
    // ignore write errors (e.g., private mode)
  }
}

export function updateAndGetDelta(key, currentValue) {
  // Only compute and store for valid numbers
  const isNum = typeof currentValue === 'number' && !Number.isNaN(currentValue);
  const cache = readCache();
  const prevEntry = cache[key];
  const prev = prevEntry && typeof prevEntry.value === 'number' ? prevEntry.value : null;
  const delta = prev != null && isNum ? currentValue - prev : null;
  const direction = delta == null ? null : (delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat');

  if (isNum) {
    cache[key] = { value: currentValue, ts: Date.now() };
    writeCache(cache);
  }

  return { prev, delta, direction };
}

export function getLastValue(key) {
  const cache = readCache();
  const prevEntry = cache[key];
  return prevEntry ? prevEntry.value : null;
}