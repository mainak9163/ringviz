// lib/hashing.ts
import { HASH_SPACE } from './types/ring';

export function hashString(str: string): number {
  let hash = 0x811c9dc5;

  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }

  // Final avalanche step to avoid visible clustering for similar strings.
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;

  return hash >>> 0;
}

export function normalizeHash(hash: number): number {
  return hash / HASH_SPACE;
}
