import Link from "next/link";
import { NewProjectForm } from "@/app/(dash)/projects/new/NewProjectForm";

export const metadata = { title: "Add a client app" };

export default function DemoNewProjectPage() {
  return (
    <div className="max-w-3xl">
      <Link href="/demo" className="link text-sm text-muted">Client apps</Link>
      <h1 className="mt-4 text-3xl">Add a client app</h1>
      <p className="mt-3 max-w-2xl text-muted">
        FORGE reads the published app the way any visitor&rsquo;s browser does: its pages and code, never its database passwords. Checks only read data.
      </p>
      <NewProjectForm />
    </div>
  );
}
