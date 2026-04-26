// lib/hashing.ts
import { HASH_SPACE } from './types/ring';

export function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash >>> 0;
}

export function normalizeHash(hash: number): number {
  return hash / HASH_SPACE;
}