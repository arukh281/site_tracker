import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import {
  getProjectName,
  projectProgress,
  listFlatsWithFloor,
} from "@/lib/queries";
import { addFloor, addFlat, deleteFloor, deleteFlat, deleteProject } from "@/app/actions";
import { ProgressBar } from "@/components/ProgressBar";
import { ConfirmForm } from "@/components/ConfirmForm";
import type { FlatRow } from "@/lib/types";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  await connection();
  const { projectId } = await params;

  const name = await getProjectName(projectId);
  if (!name) notFound();

  const [progress, flats] = await Promise.all([
    projectProgress(projectId),
    listFlatsWithFloor(projectId),
  ]);

  // Group flats under their floor, preserving query order.
  const floors: { id: string; name: string; flats: FlatRow[] }[] = [];
  const indexById = new Map<string, number>();
  for (const f of flats) {
    let idx = indexById.get(f.floor_id);
    if (idx === undefined) {
      idx = floors.length;
      indexById.set(f.floor_id, idx);
      floors.push({ id: f.floor_id, name: f.floor_name, flats: [] });
    }
    floors[idx].flats.push(f);
  }

  const nextFloorName = `Floor ${floors.length + 1}`;

  return (
    <main className="container">
      <div className="crumb">
        <Link href="/">&lsaquo; Sites</Link>
      </div>

      <header className="app-header row-between">
        <div>
          <h1>{name}</h1>
          <p className="muted">Site progress</p>
        </div>
        <ConfirmForm
          action={deleteProject}
          hidden={{ id: projectId }}
          message={`Delete "${name}"?`}
          className="del"
        >
          <button className="icon-btn" aria-label="Delete site">
            &times;
          </button>
        </ConfirmForm>
      </header>

      <div className="summary-card">
        <ProgressBar done={progress.done} total={progress.total} />
      </div>

      {floors.length === 0 ? (
        <p className="empty">
          No floors yet. Add one below — each floor comes with 2 standard flats
          (3 BHK + 3 toilet), fully checklisted.
        </p>
      ) : (
        floors.map((floor) => (
          <section key={floor.id} className="floor">
            <div className="floor-head">
              <h2>{floor.name}</h2>
              <ConfirmForm
                action={deleteFloor}
                hidden={{ id: floor.id, projectId }}
                message={`Delete ${floor.name} and its flats?`}
                className="del"
              >
                <button className="icon-btn sm" aria-label="Delete floor">
                  &times;
                </button>
              </ConfirmForm>
            </div>

            <ul className="list">
              {floor.flats.map((f) => (
                <li key={f.id} className="card-row">
                  <Link href={`/f/${f.id}`} className="card">
                    <div className="card-head">
                      <span className="card-title">{f.name}</span>
                      <span className="chev">&rsaquo;</span>
                    </div>
                    <ProgressBar done={f.done} total={f.total} />
                  </Link>
                  <ConfirmForm
                    action={deleteFlat}
                    hidden={{ id: f.id, projectId }}
                    message={`Delete ${f.name}?`}
                    className="del"
                  >
                    <button className="icon-btn" aria-label="Delete flat">
                      &times;
                    </button>
                  </ConfirmForm>
                </li>
              ))}
            </ul>

            <form action={addFlat} className="inline-add">
              <input type="hidden" name="floorId" value={floor.id} />
              <button type="submit" className="btn-ghost">
                + Add flat to {floor.name}
              </button>
            </form>
          </section>
        ))
      )}

      <form action={addFloor} className="add-form">
        <input type="hidden" name="projectId" value={projectId} />
        <input name="name" defaultValue={nextFloorName} required maxLength={40} />
        <button type="submit" className="btn-primary">
          Add floor
        </button>
      </form>
    </main>
  );
}
