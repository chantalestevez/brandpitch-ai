import posthog from "posthog-js";

const POSTHOG_KEY = "phc_pNhRLopQoahQLrmUampRRm3co9G4CNAHGWrnLGJgid2a";
const POSTHOG_HOST = "https://us.i.posthog.com";

export function initPostHog() {
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    person_profiles: "identified_only",
  });
}

export function identifyUser(userId, properties = {}) {
  posthog.identify(userId, properties);
}

export function trackEvent(eventName, properties = {}) {
  posthog.capture(eventName, {
    timestamp: new Date().toISOString(),
    ...properties,
  });
}