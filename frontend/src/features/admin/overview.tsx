"use client";

import { useRouter } from "next/navigation";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { ApiError, can, type DashboardData, type Session } from "./api";
import { service } from "./service";
import styles from "./admin.module.css";

const tiles: [string, string, string, IconName, string][] = [
  ["admissions", "Total Admission Enquiries", "admissions", "users", "Across all enquiry statuses"],
  ["new", "New Admission Enquiries", "admissions", "graduation", "Awaiting a first response"],
  ["followUpAdmissions", "Follow-ups Required", "admissions?status=Follow-up+Required", "calendar", "Further contact required"],
  ["contacts", "Total Contact Enquiries", "contact-enquiries", "mail", "Messages received"],
  ["events", "Upcoming Events", "events", "calendar", "Scheduled school events"],
  ["news", "Published News", "news", "book", "News posts marked published"],
];
const sections: [string, string, string?][] = [["admissions", "Recent admission enquiries", "admissions"], ["contacts", "Recent contact messages", "contact-enquiries"]];
const actions = [["Add News", "news"], ["Create Event", "events"], ["Upload Gallery Images", "gallery"], ["Publish Notice", "notices"], ["Upload Document", "documents/cbse-disclosure"], ["View Enquiries", "admissions"]];

export function Overview({ session }: { session: Session }) {
  const router = useRouter();
  const [data, setData] = useState<DashboardData>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    service.dashboard().then(result => { if (current) setData(result); }, failure => {
      if (!current) return;
      if (failure instanceof ApiError && failure.status === 401) router.replace("/admin/login");
      else setError(failure instanceof Error ? failure.message : "Dashboard loading failed.");
    });
    return () => { current = false; };
  }, [attempt, router]);
  return <>
    <section className={styles.welcome}><h1>Overview</h1><p>Welcome back, {session.name}.</p></section>
    {error ? <p role="alert" className={styles.error}>{error} <button onClick={() => { setError(""); setAttempt(attempt + 1); }}>Retry</button></p> :
      !data ? <div className={styles.stats} role="status" aria-label="Loading dashboard">{tiles.map(([key]) => <div key={key} className={styles.skeleton} />)}</div> : <>
        <div className={styles.stats}>{tiles.filter(([, , path]) => can(session, path.split("?")[0])).map(([key, label, path, icon, detail]) => <Link className={styles.stat} key={key} href={"/admin/" + path + (key === "new" ? "?status=New" : "")}><Icon name={icon} /><span>{label}</span><strong>{data.counts[key] ?? "—"}</strong><small>{detail}</small></Link>)}</div>
        <section className={styles.card}><h2>Quick actions</h2><div className={styles.actions}>{actions.filter(([, path]) => can(session, path, path === "admissions" ? "read" : "create")).map(([label, path]) => <Link className={styles.secondary} key={path} href={"/admin/" + path + (path === "admissions" ? "" : "?new=1")}>{label}</Link>)}</div></section>
        <div className={styles.twoColumns}>{sections.filter(([, , path]) => !path || can(session, path)).map(([key, label]) => <section className={styles.card} key={key}><h2>{label}</h2>{data.recent[key]?.length ? <ul className={styles.recent}>{data.recent[key].map((entry, index) => <li key={index}><strong>{entry.title}</strong><span>{entry.detail}</span></li>)}</ul> : <p>No records to display.</p>}</section>)}</div>
      </>}
  </>;
}

