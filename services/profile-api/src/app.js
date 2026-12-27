const cors = require('cors');
const express = require('express');

const { validateProfile } = require('./validateProfile');

const UNIQUE_VIOLATION = '23505';

/** Builds the Express app. Dependencies are passed in so tests can fake them. */
function createApp({ authMiddleware, getUserId, getUserEmail, profileStore }) {
  const app = express();
  app.use(cors());

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  // The user ID always comes from the verified token, never from the request.
  const requireUser = (req, res, next) => {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Sign in required' });
    }
    req.userId = userId;
    next();
  };

  const router = express.Router();
  router.use(authMiddleware, requireUser, express.json());

  router.get('/me', async (req, res) => {
    const profile = await profileStore.findByClerkId(req.userId);
    res.json({ profile });
  });

  router.put('/me', async (req, res) => {
    const { profile, errors } = validateProfile(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Invalid profile', details: errors });
    }

    const email = await getUserEmail(req.userId);
    const saved = await profileStore.save({ ...profile, clerk_id: req.userId, email });
    res.json({ profile: saved });
  });

  app.use('/api/user-profile', router);

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Request body is not valid JSON' });
    }
    if (error.code === UNIQUE_VIOLATION) {
      return res.status(409).json({ error: 'This email already belongs to another profile' });
    }
    console.error(error);
    res.status(500).json({ error: 'Something went wrong' });
  });

  return app;
}

module.exports = { createApp };
