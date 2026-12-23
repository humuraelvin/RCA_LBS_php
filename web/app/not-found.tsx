import Link from "next/link";
import { Container, EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <Container>
      <EmptyState title="Page not found" body="That shelf does not exist. Head back to the catalogue." action={<Link href="/catalogue" className="btn btn-primary btn-sm">Browse catalogue</Link>} />
    </Container>
  );
}
