"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { school } from "@/config/site";
import { navigation } from "@/config/navigation";
import { Brand } from "./brand";
import { schoolDisplay } from "@/lib/school-display";
import { Icon } from "@/components/ui/icon";

const utilityHideOffset = 60;
const scrollDirectionThreshold = 8;

export function SiteHeader({ identity = schoolDisplay() }: { identity?: ReturnType<typeof schoolDisplay> }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [utilityHidden, setUtilityHidden] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const utilityRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const header = rootRef.current;
    const panel = panelRef.current;
    if (!header || !panel) return;

    const background = Array.from(document.querySelectorAll<HTMLElement>(
      ".public-site > :not(.site-header), .skip-link"
    )).filter(element => !element.inert);
    background.forEach(element => { element.inert = true; });
    panel.scrollTop = 0;
    toggleRef.current?.focus({ preventScroll: true });
    return () => {
      background.forEach(element => { element.inert = false; });
    };
  }, [mobileOpen]);

  function closeNavigation() {
    if (mobileOpen) toggleRef.current?.focus({ preventScroll: true });
    setMobileOpen(false);
    setOpenDropdown(null);
  }

  useEffect(() => {
    const header = rootRef.current;
    const utility = utilityRef.current;
    if (!header || !utility) return;

    const row = toggleRef.current?.parentElement;
    const measureUtility = () => {
      if (row) header.style.setProperty("--brand-height", row.offsetHeight + "px");
      header.style.setProperty("--utility-bar-height", `${utility.getBoundingClientRect().height}px`);
    };
    const observer = new ResizeObserver(measureUtility);
    measureUtility();
    observer.observe(utility);
    if (row) observer.observe(row);

    let hidden = false;
    let turningPoint = Math.max(0, window.scrollY);
    const onScroll = () => {
      const position = Math.max(0, window.scrollY);
      // Measure from the last extreme so small reversals don't toggle the bar.
      turningPoint = hidden ? Math.max(turningPoint, position) : Math.min(turningPoint, position);
      const nextHidden = hidden
        ? position > 0 && turningPoint - position < scrollDirectionThreshold
        : position > utilityHideOffset && position - turningPoint >= scrollDirectionThreshold;

      if (nextHidden === hidden) return;
      hidden = nextHidden;
      turningPoint = position;
      setUtilityHidden(hidden);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const outsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setMobileOpen(false);
        setOpenDropdown(null);
      }
    };
    const onHistoryChange = () => { setMobileOpen(false); setOpenDropdown(null); };
    const desktop = window.matchMedia("(min-width: 1200px)");
    const onResize = () => { setMobileOpen(false); setOpenDropdown(null); };
    document.addEventListener("pointerdown", outsideClick);
    window.addEventListener("popstate", onHistoryChange);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("pointerdown", outsideClick);
      window.removeEventListener("popstate", onHistoryChange);
      desktop.removeEventListener("change", onResize);
    };
  }, []);

  return (
    <header className="site-header" data-mobile-open={mobileOpen} data-utility-hidden={utilityHidden} ref={rootRef} onKeyDown={(event) => {
      if (mobileOpen && event.key === "Tab") {
        const first = rootRef.current?.querySelector<HTMLAnchorElement>(".header-brand");
        const last = panelRef.current?.querySelector<HTMLAnchorElement>(".nav-enquiry");
        if (event.shiftKey && event.target === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && event.target === last) {
          event.preventDefault();
          first?.focus();
        }
      }
      if (event.key !== "Escape") return;
      if (mobileOpen) closeNavigation();
      else if (openDropdown) {
        document.getElementById(`nav-${openDropdown}-trigger`)?.focus();
        setOpenDropdown(null);
      }
    }}>
      <div className="utility-bar" ref={utilityRef} inert={utilityHidden || mobileOpen}>
        <div className="container utility-inner">
          <div className="utility-identity">
            <span><Icon name="award" /> CBSE affiliation: {identity.affiliation}</span>
            <span>School code: {identity.code}</span>
            <span className="school-origin">Est. {school.established} &middot; {school.locality}</span>
          </div>
          <a href={`mailto:${identity.email}`} className="utility-email"><Icon name="mail" />{identity.email}</a>
          <a href={identity.phones[0].href} className="utility-phone"><Icon name="phone" />{identity.phones[0].display}</a>
        </div>
      </div>
      <div className="container header-inner">
        <Brand name={identity.name} header onNavigate={closeNavigation} />
        <button type="button" className="menu-toggle" ref={toggleRef} aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} aria-controls="site-navigation" onClick={() => mobileOpen ? closeNavigation() : setMobileOpen(true)}>
          <Icon name={mobileOpen ? "close" : "menu"} />
        </button>
        <nav ref={panelRef} id="site-navigation" className="navigation-panel" data-open={mobileOpen} aria-label="Main navigation" onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpenDropdown(null);
        }}>
          <ul className="navigation-list">
            {navigation.map((item) => {
              if ("href" in item) return (
                <li key={item.href}><Link className="nav-link" href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={closeNavigation}>{item.label}</Link></li>
              );
              const expanded = openDropdown === item.id;
              const active = item.children.some((child) => child.href === pathname || pathname.startsWith(child.href + "/"));
              return (
                <li className="nav-group" key={item.id}>
                  <button id={`nav-${item.id}-trigger`} className={`nav-link nav-disclosure${active ? " is-active" : ""}`} type="button" aria-expanded={expanded} aria-controls={`nav-${item.id}-links`} onClick={() => setOpenDropdown(expanded ? null : item.id)} onKeyDown={(event) => {
                    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                      event.preventDefault();
                      setOpenDropdown(item.id);
                      requestAnimationFrame(() => {
                        const links = document.getElementById(`nav-${item.id}-links`)?.querySelectorAll<HTMLAnchorElement>("a");
                        (event.key === "ArrowUp" ? links?.[links.length - 1] : links?.[0])?.focus();
                      });
                    }
                  }}>{item.label}<Icon name="chevron" /></button>
                  <ul className="nav-dropdown" id={`nav-${item.id}-links`} hidden={!expanded}>
                    {item.children.map((child) => <li key={child.href}><Link href={child.href} aria-current={pathname === child.href ? "page" : undefined} onClick={closeNavigation}>{child.label}</Link></li>)}
                  </ul>
                </li>
              );
            })}
          </ul>
          <Link href={school.enquiryHref} className="button button--gold nav-enquiry" onClick={() => {
            closeNavigation();
            if (pathname === "/admissions") document.getElementById("enquiry")?.scrollIntoView();
          }}>Enquire Now<Icon name="arrowRight" /></Link>
        </nav>
      </div>
    </header>
  );
}
