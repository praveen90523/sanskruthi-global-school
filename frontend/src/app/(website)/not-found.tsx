import { ButtonLink } from "@/components/ui/button-link";

export default function NotFound() {
  return <main id="main-content" className="container not-found" tabIndex={-1}><h1>Page Not Found</h1><p>The page you’re looking for may have moved or is unavailable.</p><ButtonLink href="/">Back to Home</ButtonLink> <ButtonLink href="/contact" variant="outline">Contact School</ButtonLink></main>;
}
