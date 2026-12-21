"use client";

import { useEffect, useState } from "react";

const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const preferenceKey = "school-analytics-consent";
const analyticsEnabled = /^G-[A-Z0-9]+$/.test(measurementId ?? "");
type AnalyticsEvent = "admission_enquiry_success" | "contact_enquiry_success" | "phone_click" | "whatsapp_click" | "maps_click" | "circular_download";
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
const privacySettings = () => ({ page_location: window.location.origin + "/", page_referrer: "", page_title: "Sanskruti Global School" });

function hasConsent() {
  try { return localStorage.getItem(preferenceKey) === "granted"; }
  catch { return false; }
}

export function trackSchoolEvent(event: AnalyticsEvent) {
  if (!analyticsEnabled || !hasConsent()) return;
  (window as AnalyticsWindow).gtag?.("event", event, privacySettings());
}

export function SiteAnalytics() {
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    if (!analyticsEnabled) return;
    function syncConsent() {
      const consent = hasConsent();
      setGranted(consent);
      if (measurementId) Reflect.set(window, "ga-disable-" + measurementId, !consent);
    }
    syncConsent();
    window.addEventListener("storage", syncConsent);
    return () => window.removeEventListener("storage", syncConsent);
  }, []);

  useEffect(() => {
    if (!granted || !measurementId) return;
    const analytics = window as AnalyticsWindow;
    if (!analytics.gtag) {
      const queue = analytics.dataLayer ??= [];
      // The Google tag command queue expects the arguments object.
      // eslint-disable-next-line prefer-rest-params
      analytics.gtag = function () { queue.push(arguments); };
      analytics.gtag("js", new Date());
      analytics.gtag("config", measurementId, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        ...privacySettings(),
      });
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
      document.head.append(script);
    }
    function trackLink(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const url = new URL(link.href);
      if (url.protocol === "tel:") trackSchoolEvent("phone_click");
      if (url.hostname === "wa.me") trackSchoolEvent("whatsapp_click");
      if (url.hostname === "maps.app.goo.gl" || (url.hostname === "www.google.com" && url.pathname.startsWith("/maps"))) trackSchoolEvent("maps_click");
      if (link.dataset.analytics === "circular-download") trackSchoolEvent("circular_download");
    }
    document.addEventListener("click", trackLink);
    return () => document.removeEventListener("click", trackLink);
  }, [granted]);

  if (!analyticsEnabled) return null;
  return <div className="container py-3 text-sm">
    <button type="button" className="text-link" aria-pressed={granted} onClick={() => {
      try {
        localStorage.setItem(preferenceKey, granted ? "denied" : "granted");
        Reflect.set(window, "ga-disable-" + measurementId, granted);
        setGranted(!granted);
      } catch { /* Consent remains off when preference storage is unavailable. */ }
    }}>{granted ? "Disable optional analytics" : "Enable optional analytics"}</button>
  </div>;
}
