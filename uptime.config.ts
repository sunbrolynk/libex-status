// Don't edit this line
import { MaintenanceConfig, PageConfig, WorkerConfig } from './types/config'

const pageConfig: PageConfig = {
  title: 'Libex Status',
  links: [
    { link: 'https://libexdb.com', label: 'Libex' },
    { link: 'https://github.com/LibexHQ/Libex', label: 'GitHub', highlight: true },
  ],
  favicon: '/favicon.png',
  logo: '/logo.png',
  customFooter:
    'Status for the public <a href="https://libexdb.com">Libex</a> instance, powered by <a href="https://github.com/lyc8503/UptimeFlare">UptimeFlare</a>.',
}

const workerConfig: WorkerConfig = {
  monitors: [
    {
      id: 'api',
      name: 'API',
      method: 'GET',
      target: 'https://libexdb.com/',
      statusPageLink: 'https://libexdb.com/',
      expectedCodes: [200],
      timeout: 10000,
    },
    {
      id: 'health',
      name: 'API health',
      method: 'GET',
      target: 'https://libexdb.com/health',
      expectedCodes: [200],
      responseKeyword: '"status":"ok"',
      timeout: 10000,
    },
    {
      id: 'libex-search',
      name: 'Search',
      method: 'GET',
      target: 'https://libexdb.com/search?region=us&title=the%20hobbit&limit=1',
      expectedCodes: [200],
      timeout: 20000,
      // Each check is a live Audible search, so it runs less often than the rest
      intervalMinutes: 5,
      // A live Audible search answers in about 1.5 to 2 s and up to about 3.3 s while working, so
      // only a crawl past 6 s counts as degraded
      slowMs: 6000,
    },
    {
      id: 'db_stats',
      name: 'Database stats',
      method: 'GET',
      target: 'https://libexdb.com/db/stats',
      statusPageLink: 'https://libexdb.com/db/stats',
      expectedCodes: [200],
      timeout: 15000,
    },
    {
      // On GitHub Pages, so a failure here means Pages or DNS, not the API
      id: 'docs',
      name: 'Docs',
      method: 'GET',
      target: 'https://docs.libexdb.com/',
      statusPageLink: 'https://docs.libexdb.com/',
      expectedCodes: [200],
      timeout: 10000,
    },
  ],
  notification: {
    // Discord and Gotify webhooks from the DISCORD_WEBHOOK_URL, GOTIFY_URL and GOTIFY_TOKEN repo
    // secrets, inlined when deploy.yml builds the worker; each is skipped when its secrets are unset
    webhook: [
      process.env.DISCORD_WEBHOOK_URL
        ? {
            url: process.env.DISCORD_WEBHOOK_URL,
            payloadType: 'json' as const,
            payload: { content: '$MSG' },
            timeout: 10000,
          }
        : undefined,
      process.env.GOTIFY_URL && process.env.GOTIFY_TOKEN
        ? {
            url: process.env.GOTIFY_URL,
            method: 'POST' as const,
            headers: { 'X-Gotify-Key': process.env.GOTIFY_TOKEN },
            payloadType: 'json' as const,
            payload: { title: 'Libex status', message: '$MSG', priority: 8 },
            timeout: 10000,
          }
        : undefined,
    ].filter((w) => w !== undefined),
    timeZone: 'America/Denver',
    // A failure is an outage only past 3 minutes: the alert waits this long, and the page leaves
    // shorter failures off the bars, the notices and the status. Search, checked every 5 minutes,
    // waits for its next check, at 5 minutes.
    gracePeriod: 3,
    // Down and recovery only, not every change of error text while it's down
    skipErrorChangeNotification: true,
  },
}

const maintenances: MaintenanceConfig[] = []

// Don't edit this line
export { maintenances, pageConfig, workerConfig }
