// Load env vars first — instrument.ts runs before Nest's ConfigModule,
// so Sentry.init needs process.env populated by the time it executes.
import 'dotenv/config';

import * as Sentry from '@sentry/nestjs';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  integrations: [nodeProfilingIntegration()],
  // 1.0 on purpose: capture every request while developing.
  tracesSampleRate: 1.0,
  profilesSampleRate: 1.0,
  environment: process.env.NODE_ENV,
});
