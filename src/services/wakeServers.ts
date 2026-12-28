import { ML_API_URL, PROFILE_API_URL } from './config';

/** Free hosting puts idle servers to sleep, so start waking both as early as possible. */
export const wakeServers = () => {
  for (const url of [ML_API_URL, PROFILE_API_URL]) {
    fetch(`${url}/health`).catch(() => {
      // The real request that follows reports any problem.
    });
  }
};
