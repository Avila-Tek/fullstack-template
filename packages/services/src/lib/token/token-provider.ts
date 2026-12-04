import { localStorageKeysEnumObject } from '../localStorage';

/**
 * Token provider utility for API authentication - Client-side only (synchronous)
 * Retrieves access token from localStorage
 * @returns The access token or undefined if not found
 */
export function getAccessToken(): string | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }

  // Get token from localStorage
  const token = localStorage.getItem(localStorageKeysEnumObject.accessToken);
  if (token) {
    return token;
  }

  return undefined;
}
