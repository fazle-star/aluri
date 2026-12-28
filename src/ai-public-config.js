// Public sitekey only. Never put TEST_TOKEN, TURNSTILE_SECRET or another secret here.
export const TURNSTILE_SITE_KEY = "0x4AAAAAAHFkwFE9EJhyVzfMzfz1u43iBUw"
export const AI_ENDPOINT = import.meta.env.DEV
  ? '/api/aluri-ai'
  : 'https://aluri-ai.fazle-star.workers.dev/ask-public'
export const AI_ENABLED = import.meta.env.DEV || Boolean(TURNSTILE_SITE_KEY)
