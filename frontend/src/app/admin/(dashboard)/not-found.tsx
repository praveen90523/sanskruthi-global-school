import Link from "next/link";

export default function MissingAdminPage() {
  return <><h1>Admin page not found</h1><Link href="/admin">Return to overview</Link></>;
}
