export function formatEnv(key, defaultValue, cb) {
  const value = process.env[key] ?? defaultValue;

  if (cb) return cb(value);
  return value;
}

export function env(key, defaultValue = null) {
  return formatEnv(key, defaultValue);
}

export function envNumber(key, defaultValue = null) {
  return formatEnv(key, defaultValue, (v) => Number(v));
}

export function envBoolean(key, defaultValue = null) {
  return formatEnv(key, defaultValue, (v) => v === "true" || v === true);
}
