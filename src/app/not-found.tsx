import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";

export const metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-ink">Page not found</h1>
      <p className="mt-2 text-muted">
        The page you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block text-sm font-medium text-link hover:text-link-hover"
      >
        &larr; Back to home
      </Link>
    </PageContainer>
  );
}
