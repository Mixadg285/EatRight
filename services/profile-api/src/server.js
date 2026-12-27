require('dotenv').config({ quiet: true });
const { clerkClient, clerkMiddleware, getAuth } = require('@clerk/express');
const { createClient } = require('@supabase/supabase-js');

const { createApp } = require('./app');
const { createProfileStore } = require('./profileStore');

const REQUIRED_ENV = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'CLERK_PUBLISHABLE_KEY',
  'CLERK_SECRET_KEY',
];

const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(', ')}. See .env.example.`);
  process.exit(1);
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);

const app = createApp({
  authMiddleware: clerkMiddleware(),
  getUserId: (req) => getAuth(req).userId,
  getUserEmail: async (userId) => {
    const user = await clerkClient.users.getUser(userId);
    return user.primaryEmailAddress?.emailAddress ?? null;
  },
  profileStore: createProfileStore(supabase),
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Profile API listening on port ${port}`));
