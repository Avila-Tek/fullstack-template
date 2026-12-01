import { API, getAccessToken } from '@repo/services';

let api: API | null = null;

export function getAPIClient(token?: string): API {
  let baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  baseURL += '/api';
  if (!api) {
    // A function, so each request reads the token saved at sign-in; a
    // value would freeze whatever localStorage held when this module loaded.
    api = new API({ token: token ?? getAccessToken, baseURL });
  }
  return api;
}
