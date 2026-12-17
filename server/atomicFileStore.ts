import fs from 'fs';
import path from 'path';

export interface AtomicWriteOptions {
  mode?: number;
}

/**
 * Atomically writes JSON payload to disk using write-temp + renameSync
 * so partial writes or concurrent crashes never corrupt sovereign ledgers.
 */
export function atomicWriteJsonSync(
  filePath: string,
  data: unknown,
  options: AtomicWriteOptions = {}
): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const uniqueSuffix = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const tmpPath = `${filePath}.tmp-${uniqueSuffix}`;
  const serialized = JSON.stringify(data, null, 2);

  try {
    fs.writeFileSync(tmpPath, serialized, {
      encoding: 'utf-8',
      ...(options.mode !== undefined ? { mode: options.mode } : {}),
    });
    fs.renameSync(tmpPath, filePath);
    if (options.mode !== undefined) {
      try {
        fs.chmodSync(filePath, options.mode);
      } catch {
        // Ignore on filesystems that do not support POSIX chmod
      }
    }
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) {
        fs.unlinkSync(tmpPath);
      }
    } catch {
      // Best-effort cleanup of temp file
    }
    throw err;
  }
}

export function readJsonFileSync<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
