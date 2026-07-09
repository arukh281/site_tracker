import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getFlatHeader, listRooms } from "@/lib/queries";
import { addRoom, deleteRoom } from "@/app/actions";
import { ProgressBar } from "@/components/ProgressBar";
import { ConfirmForm } from "@/components/ConfirmForm";

export default async function FlatPage({
  params,
}: {
  params: Promise<{ flatId: string }>;
}) {
  await connection();
  const { flatId } = await params;

  const header = await getFlatHeader(flatId);
  if (!header) notFound();

  const rooms = await listRooms(flatId);
  const total = rooms.reduce((a, r) => a + r.total, 0);
  const done = rooms.reduce((a, r) => a + r.done, 0);

  return (
    <main className="container">
      <div className="crumb">
        <Link href={`/p/${header.project_id}`}>
          &lsaquo; {header.project_name}
        </Link>
      </div>

      <header className="app-header">
        <h1>{header.name}</h1>
        <p className="muted">
          {header.floor_name} · {header.project_name}
        </p>
      </header>

      <div className="summary-card">
        <ProgressBar done={done} total={total} />
      </div>

      {rooms.length === 0 ? (
        <p className="empty">No rooms yet. Add one below.</p>
      ) : (
        <ul className="list">
          {rooms.map((r) => (
            <li key={r.id} className="card-row">
              <Link href={`/r/${r.id}`} className="card">
                <div className="card-head">
                  <span className="card-title">{r.name}</span>
                  <span className="chev">&rsaquo;</span>
                </div>
                <ProgressBar done={r.done} total={r.total} />
              </Link>
              <ConfirmForm
                action={deleteRoom}
                hidden={{ id: r.id, flatId }}
                message={`Delete ${r.name}?`}
                className="del"
              >
                <button className="icon-btn" aria-label="Delete room">
                  &times;
                </button>
              </ConfirmForm>
            </li>
          ))}
        </ul>
      )}

      <form action={addRoom} className="add-form">
        <input type="hidden" name="flatId" value={flatId} />
        <input
          name="name"
          placeholder="Add a room / area"
          required
          maxLength={60}
          autoComplete="off"
        />
        <button type="submit" className="btn-primary">
          Add
        </button>
      </form>
    </main>
  );
}
