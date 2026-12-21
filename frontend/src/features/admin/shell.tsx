"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { school } from "@/config/site";
import { Icon, type IconName } from "@/components/ui/icon";
import { SchoolLogo } from "@/components/media/school-logo";
import { auth, can, type Session } from "./api";
import { groups, moduleUrl, modules } from "./modules";
import styles from "./admin.module.css";

const groupIcons: Record<string, IconName> = {
  "Enquiry management": "users", "Website content": "globe", "Content management": "layers",
  "Document management": "document", "Settings & accounts": "shield",
};

export function Shell({ session, children }: { session: Session; children: ReactNode }) {
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const active = modules.find(module => moduleUrl(module.path) === pathname);
  const matches = modules.filter(module => can(session, module.path) && module.title.toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(() => {
    function restore(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  async function logout() {
    setSigningOut(true);
    setError("");
    try {
      await auth.logout();
      window.location.replace("/admin/login");
    } catch { setError("Sign-out failed. Please retry."); setSigningOut(false); }
  }
  const link = (path: string, name: string) => <Link key={path} href={path} onClick={() => drawer.current?.close()} aria-current={pathname === path ? "page" : undefined}>{name}</Link>;
  const navigation = () => <>
    <div className={styles.brand}><SchoolLogo className={styles.mark} sizes="52px" /><div><strong>{school.name}</strong><small>Admin Portal</small></div></div>
    <nav aria-label="Administration">
      {link("/admin", "Overview")}
      {groups.map(group => {
        const items = group.modules.filter(module => can(session, module.path));
        return items.length > 0 && <details key={group.title + pathname} open={items.some(module => moduleUrl(module.path) === pathname)}>
          <summary><Icon name={groupIcons[group.title] ?? "layers"} /> {group.title}</summary>
          {items.map(module => link(moduleUrl(module.path), module.title))}
        </details>;
      })}
      {link("/", "View Website")}
      <button type="button" onClick={logout} disabled={signingOut}>Logout</button>
    </nav>
  </>;
  return <div className={styles.shell} data-collapsed={collapsed}>
    <aside className={styles.sidebar}>{navigation()}</aside>
    <dialog aria-label="Admin navigation" className={styles.drawer} ref={drawer}>
      <form method="dialog"><button>Close navigation</button></form>
      {navigation()}
    </dialog>
    <div className={styles.workspace}>
      <header className={styles.topbar}>
        <button type="button" className={styles.desktopToggle} onClick={() => setCollapsed(!collapsed)} aria-expanded={!collapsed}><Icon name="menu" /> <span>Menu</span></button>
        <button type="button" className={styles.mobileToggle} onClick={() => drawer.current?.showModal()}><Icon name="menu" /> Menu</button>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/admin">Admin</Link> / {active?.title ?? "Overview"}</nav>
        <div className={styles.search}><input type="search" aria-label="Search admin pages" placeholder="Find an admin page" value={query} onChange={event => setQuery(event.target.value)} />
          {query.trim() && <div className={styles.popover}>{matches.length ? matches.map(module => <Link href={moduleUrl(module.path)} key={module.path} onClick={() => setQuery("")}>{module.title}</Link>) : <span>No matching pages</span>}</div>}
        </div>
        <Link className={styles.websiteLink} href="/">View Website</Link>
        <details className={styles.dropdown}><summary><span className={styles.avatar} aria-hidden="true">{session.name.slice(0, 1)}</span> <span>{session.name}</span></summary>
          <div className={styles.popover}>{can(session, "profile") && link("/admin/profile", "My Profile")}{can(session, "settings") && link("/admin/settings", "Settings")}<button onClick={logout} disabled={signingOut}>Logout</button></div>
        </details>
      </header>
      <main className={styles.content} id="main-content" tabIndex={-1}>
        {error && <p className={styles.error} role="alert">{error}</p>}
        {children}
      </main>
      <footer className={styles.footer}>© {new Date().getFullYear()} {school.name}</footer>
    </div>
  </div>;
}

