import type { Metadata } from "next";
import { PhotographyAdmin } from "@/components/photography-admin";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Photography admin",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const errors: Record<string, string> = {
  invalid_state:
    "The sign-in attempt expired or was invalid. Please try again.",
  unauthorized_account:
    "That GitHub account is not on the administrator allowlist.",
  github_error: "GitHub sign-in could not be completed. Please try again.",
  logged_out: "You have been signed out.",
};

export default async function PhotographyAdminPage({ searchParams }: Props) {
  const session = await getAdminSession();
  const params = await searchParams;

  if (!session) {
    const message =
      errors[first(params.error) || ""] ||
      (first(params.logged_out) ? errors.logged_out : undefined);
    return (
      <main className="wrap admin-page admin-login" id="main-content">
        <p className="eyebrow">
          <span>PRIVATE WORKSPACE</span>
          <span className="status-dot" />
        </p>
        <h1>
          Photography <em>admin.</em>
        </h1>
        <p className="page-description">
          Manage the Cloudinary collection that powers the public photography
          journal.
        </p>
        {message ? (
          <p className="admin-status" role="status">
            {message}
          </p>
        ) : null}
        <a className="button primary" href="/api/auth/github">
          Sign in with GitHub
        </a>
        <p className="admin-note">
          Access is limited to the configured GitHub administrator.
        </p>
      </main>
    );
  }

  return (
    <main className="wrap admin-page" id="main-content">
      <PhotographyAdmin adminLogin={session.login} />
    </main>
  );
}
