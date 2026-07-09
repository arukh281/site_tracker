import Link from "next/link";
import { connection } from "next/server";
import { listProjects } from "@/lib/queries";
import { addProject, deleteProject } from "@/app/actions";
import { ProgressBar } from "@/components/ProgressBar";
import { ConfirmForm } from "@/components/ConfirmForm";

export default async function Home() {
  await connection();
  const projects = await listProjects();

  return (
    <main className="container">
      <header className="app-header">
        <h1>Sites</h1>
        <p className="muted">What&apos;s done and what&apos;s left</p>
      </header>

      {projects.length === 0 ? (
        <p className="empty">No sites yet. Add your first one below.</p>
      ) : (
        <ul className="list">
          {projects.map((p) => (
            <li key={p.id} className="card-row">
              <Link href={`/p/${p.id}`} className="card">
                <div className="card-head">
                  <span className="card-title">{p.name}</span>
                  <span className="chev">&rsaquo;</span>
                </div>
                <ProgressBar done={p.done} total={p.total} />
              </Link>
              <ConfirmForm
                action={deleteProject}
                hidden={{ id: p.id }}
                message={`Delete "${p.name}" and everything in it?`}
                className="del"
              >
                <button className="icon-btn" aria-label="Delete site">
                  &times;
                </button>
              </ConfirmForm>
            </li>
          ))}
        </ul>
      )}

      <form action={addProject} className="add-form">
        <input
          name="name"
          placeholder="New site (e.g. Aadya Residency)"
          required
          maxLength={80}
          autoComplete="off"
        />
        <button type="submit" className="btn-primary">
          Add
        </button>
      </form>
    </main>
  );
}
