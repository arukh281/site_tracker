import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getRoomHeader, listTasks } from "@/lib/queries";
import { toggleTask, addTask, deleteTask, setTaskNote } from "@/app/actions";
import { ConfirmForm } from "@/components/ConfirmForm";
import { pct } from "@/lib/progress";

export default async function RoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  await connection();
  const { roomId } = await params;

  const header = await getRoomHeader(roomId);
  if (!header) notFound();

  const tasks = await listTasks(roomId);
  const done = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  const left = total - done;
  const p = pct(done, total);

  return (
    <main className="container">
      <div className="crumb">
        <Link href={`/f/${header.flat_id}`}>&lsaquo; {header.flat_name}</Link>
      </div>

      <header className="app-header">
        <h1>{header.name}</h1>
        <p className="muted">
          {header.flat_name} · {header.floor_name} · {header.project_name}
        </p>
      </header>

      <div className="summary-card">
        <div className="big-stat">
          <span className="big-pct">{p}%</span>
          <span className="muted">
            {done} done · {left} left
          </span>
        </div>
        <div className="bar">
          <span
            className={p === 100 ? "fill full" : "fill"}
            style={{ width: `${p}%` }}
          />
        </div>
      </div>

      {tasks.length === 0 ? (
        <p className="empty">No items yet. Add one below.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((t) => (
            <li key={t.id} className="task-row">
              <div className="task-main">
                <form action={toggleTask} className="task-toggle">
                  <input type="hidden" name="id" value={t.id} />
                  <button
                    type="submit"
                    className={t.done ? "task-btn done" : "task-btn"}
                  >
                    <span className="check" aria-hidden>
                      {t.done ? "✓" : ""}
                    </span>
                    <span className="task-name">{t.name}</span>
                  </button>
                </form>
                {t.note ? <p className="task-note">{t.note}</p> : null}
                <details className="note-edit">
                  <summary>{t.note ? "Edit note" : "+ Add note"}</summary>
                  <form action={setTaskNote} className="note-form">
                    <input type="hidden" name="id" value={t.id} />
                    <input
                      name="note"
                      defaultValue={t.note ?? ""}
                      placeholder="Short note (e.g. waiting on material)"
                      maxLength={200}
                      autoComplete="off"
                    />
                    <button type="submit" className="btn-primary sm">
                      Save
                    </button>
                  </form>
                </details>
              </div>
              <ConfirmForm
                action={deleteTask}
                hidden={{ id: t.id }}
                message="Delete this item?"
                className="task-del"
              >
                <button className="icon-btn" aria-label="Delete item">
                  &times;
                </button>
              </ConfirmForm>
            </li>
          ))}
        </ul>
      )}

      <form action={addTask} className="add-form">
        <input type="hidden" name="roomId" value={roomId} />
        <input
          name="name"
          placeholder="Add an item"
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
