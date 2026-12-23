'use strict';

if (
  process.platform === 'win32' &&
  !globalThis.__cankorootWinRenameGuardInstalled
) {
  globalThis.__cankorootWinRenameGuardInstalled = true;

  const fs = require('node:fs');
  const fsLegacy = require('fs');
  const fsPromises = require('node:fs/promises');
  const path = require('node:path');
  const { fileURLToPath } = require('node:url');

  const RETRY_CODES = new Set(['EPERM', 'EACCES', 'EBUSY']);
  const MAX_ATTEMPTS = 35;
  const BASE_DELAY_MS = 15;
  const STEP_DELAY_MS = 10;
  const MAX_DELAY_MS = 120;

  const SLEEP_SAB = new SharedArrayBuffer(4);
  const SLEEP_VIEW = new Int32Array(SLEEP_SAB);

  const REPO_NEXT_ROOT = path.resolve(__dirname, '..', '.next').toLowerCase();

  function toPathString(value) {
    if (typeof value === 'string') return value;
    if (Buffer.isBuffer(value)) return value.toString('utf8');
    if (value instanceof URL) {
      try {
        return fileURLToPath(value);
      } catch {
        return null;
      }
    }
    return null;
  }

  function isInsideNextDir(targetPath) {
    const str = toPathString(targetPath);
    if (!str) return false;
    const resolved = path.resolve(str).toLowerCase();
    const cwdNextRoot = path.resolve(process.cwd(), '.next').toLowerCase();
    return (
      resolved === REPO_NEXT_ROOT ||
      resolved.startsWith(REPO_NEXT_ROOT + path.sep) ||
      resolved === cwdNextRoot ||
      resolved.startsWith(cwdNextRoot + path.sep)
    );
  }

  function isRetryableError(err) {
    return Boolean(err && typeof err === 'object' && RETRY_CODES.has(err.code));
  }

  function getDelayMs(attempt) {
    return Math.min(MAX_DELAY_MS, BASE_DELAY_MS + attempt * STEP_DELAY_MS);
  }

  function sleepSync(ms) {
    try {
      Atomics.wait(SLEEP_VIEW, 0, 0, ms);
    } catch {
      // Fallback intentionally omitted if runtime disallows Atomics.wait.
    }
  }

  function sleepAsync(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }

  function safeAssign(target, key, value) {
    if (!target) return;
    try {
      const desc = Object.getOwnPropertyDescriptor(target, key);
      if (!desc || desc.writable) {
        target[key] = value;
        return;
      }
      if (desc.configurable) {
        Object.defineProperty(target, key, { ...desc, value });
      }
    } catch {
      // Ignore frozen module namespaces.
    }
  }

  const origRenameSync = fs.renameSync.bind(fs);
  const origRenameAsync = fs.promises.rename.bind(fs.promises);
  const origRenameCb = fs.rename.bind(fs);
  const origStatSync = fs.statSync.bind(fs);
  const origCopyFileSync = fs.copyFileSync.bind(fs);
  const origUnlinkSync = fs.unlinkSync.bind(fs);
  const origPromisesStat = fs.promises.stat.bind(fs.promises);
  const origPromisesCopyFile = fs.promises.copyFile.bind(fs.promises);
  const origPromisesUnlink = fs.promises.unlink.bind(fs.promises);

  function fallbackCopySync(oldPath, newPath, originalErr) {
    let isFile = false;
    try {
      isFile = origStatSync(oldPath).isFile();
    } catch {
      throw originalErr;
    }
    if (!isFile) {
      throw originalErr;
    }
    origCopyFileSync(oldPath, newPath);
    if (isInsideNextDir(oldPath)) {
      try {
        origUnlinkSync(oldPath);
      } catch {
        // Best-effort cleanup of temp file inside .next.
      }
    }
  }

  async function fallbackCopyAsync(oldPath, newPath, originalErr) {
    let isFile = false;
    try {
      const stat = await origPromisesStat(oldPath);
      isFile = stat.isFile();
    } catch {
      throw originalErr;
    }
    if (!isFile) {
      throw originalErr;
    }
    await origPromisesCopyFile(oldPath, newPath);
    if (isInsideNextDir(oldPath)) {
      try {
        await origPromisesUnlink(oldPath);
      } catch {
        // Best-effort cleanup of temp file inside .next.
      }
    }
  }

  function guardedRenameSync(oldPath, newPath) {
    if (!isInsideNextDir(newPath)) {
      return origRenameSync(oldPath, newPath);
    }

    let lastErr;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      try {
        return origRenameSync(oldPath, newPath);
      } catch (err) {
        if (!isRetryableError(err)) {
          throw err;
        }
        lastErr = err;
        if (attempt < MAX_ATTEMPTS - 1) {
          sleepSync(getDelayMs(attempt));
        }
      }
    }

    return fallbackCopySync(oldPath, newPath, lastErr);
  }

  async function guardedRenamePromises(oldPath, newPath) {
    if (!isInsideNextDir(newPath)) {
      return origRenameAsync(oldPath, newPath);
    }

    let lastErr;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      try {
        return await origRenameAsync(oldPath, newPath);
      } catch (err) {
        if (!isRetryableError(err)) {
          throw err;
        }
        lastErr = err;
        if (attempt < MAX_ATTEMPTS - 1) {
          await sleepAsync(getDelayMs(attempt));
        }
      }
    }

    return fallbackCopyAsync(oldPath, newPath, lastErr);
  }

  function guardedRenameCb(oldPath, newPath, callback) {
    if (typeof callback !== 'function' || !isInsideNextDir(newPath)) {
      return origRenameCb(oldPath, newPath, callback);
    }

    guardedRenamePromises(oldPath, newPath).then(
      () => callback(null),
      (err) => callback(err)
    );
  }

  safeAssign(fs, 'renameSync', guardedRenameSync);
  safeAssign(fs, 'rename', guardedRenameCb);
  if (fs.promises) {
    safeAssign(fs.promises, 'rename', guardedRenamePromises);
  }

  if (fsLegacy && fsLegacy !== fs) {
    safeAssign(fsLegacy, 'renameSync', guardedRenameSync);
    safeAssign(fsLegacy, 'rename', guardedRenameCb);
    if (fsLegacy.promises && fsLegacy.promises !== fs.promises) {
      safeAssign(fsLegacy.promises, 'rename', guardedRenamePromises);
    }
  }

  if (fsPromises && fsPromises !== fs.promises) {
    safeAssign(fsPromises, 'rename', guardedRenamePromises);
  }
}
