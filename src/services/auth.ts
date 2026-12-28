import { getClerkInstance } from '@clerk/expo';

/** Proves to our APIs who is signed in. Tokens are short-lived, so ask for each request. */
export const authHeader = async () => {
  const token = await getClerkInstance().session?.getToken();
  if (!token) throw new Error('Please sign in again.');
  return { Authorization: `Bearer ${token}` };
};
