export interface StoredCookie {
  name: string;
  value: string;
  httpOnly?: boolean;
  sameSite?: string;
  secure?: boolean;
  path?: string;
  expires?: Date;
}

// In-memory stand-in for the store returned by `cookies()` from next/headers.
export class CookieJar {
  private readonly store = new Map<string, StoredCookie>();

  set(cookie: StoredCookie): void {
    this.store.set(cookie.name, cookie);
  }

  delete(name: string): void {
    this.store.delete(name);
  }

  get(name: string): StoredCookie | undefined {
    return this.store.get(name);
  }

  clear(): void {
    this.store.clear();
  }

  // What the browser would send back to the proxy on the next navigation.
  header(): string | undefined {
    const pairs = [...this.store.values()].map(
      (cookie) => `${cookie.name}=${cookie.value}`
    );
    return pairs.length > 0 ? pairs.join('; ') : undefined;
  }
}
