import { db } from "./db";
import { standardFlatRooms, FLATS_PER_FLOOR } from "./templates";
import type { ProjectRow, FlatRow, RoomRow, TaskRow } from "./types";

// Small helper: run a parameterized query and return typed rows.
async function rows<T>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await db().query(text, params as never)) as T[];
}

// ---- reads ---------------------------------------------------------------

export async function listProjects(): Promise<ProjectRow[]> {
  return rows<ProjectRow>(
    `select p.id, p.name, p.created_at,
       count(t.id)::int as total,
       coalesce(sum(case when t.done then 1 else 0 end), 0)::int as done
     from projects p
     left join floors fl on fl.project_id = p.id
     left join flats f on f.floor_id = fl.id
     left join rooms r on r.flat_id = f.id
     left join tasks t on t.room_id = r.id
     group by p.id
     order by p.created_at desc`,
  );
}

export async function getProjectName(id: string): Promise<string | null> {
  const r = await rows<{ name: string }>(
    `select name from projects where id = $1`,
    [id],
  );
  return r[0]?.name ?? null;
}

export async function projectProgress(
  id: string,
): Promise<{ total: number; done: number }> {
  const r = await rows<{ total: number; done: number }>(
    `select count(t.id)::int as total,
       coalesce(sum(case when t.done then 1 else 0 end), 0)::int as done
     from floors fl
     left join flats f on f.floor_id = fl.id
     left join rooms r on r.flat_id = f.id
     left join tasks t on t.room_id = r.id
     where fl.project_id = $1`,
    [id],
  );
  return r[0] ?? { total: 0, done: 0 };
}

export async function listFlatsWithFloor(projectId: string): Promise<FlatRow[]> {
  return rows<FlatRow>(
    `select f.id, f.name, f.position, f.floor_id,
       fl.name as floor_name, fl.position as floor_position,
       count(t.id)::int as total,
       coalesce(sum(case when t.done then 1 else 0 end), 0)::int as done
     from floors fl
     join flats f on f.floor_id = fl.id
     left join rooms r on r.flat_id = f.id
     left join tasks t on t.room_id = r.id
     where fl.project_id = $1
     group by f.id, fl.id
     order by fl.position, f.position`,
    [projectId],
  );
}

export async function getFlatHeader(flatId: string) {
  const r = await rows<{
    id: string;
    name: string;
    floor_id: string;
    floor_name: string;
    project_id: string;
    project_name: string;
  }>(
    `select f.id, f.name, fl.id as floor_id, fl.name as floor_name,
       p.id as project_id, p.name as project_name
     from flats f
     join floors fl on fl.id = f.floor_id
     join projects p on p.id = fl.project_id
     where f.id = $1`,
    [flatId],
  );
  return r[0] ?? null;
}

export async function listRooms(flatId: string): Promise<RoomRow[]> {
  return rows<RoomRow>(
    `select r.id, r.name, r.position,
       count(t.id)::int as total,
       coalesce(sum(case when t.done then 1 else 0 end), 0)::int as done
     from rooms r
     left join tasks t on t.room_id = r.id
     where r.flat_id = $1
     group by r.id
     order by r.position, r.name`,
    [flatId],
  );
}

export async function getRoomHeader(roomId: string) {
  const r = await rows<{
    id: string;
    name: string;
    flat_id: string;
    flat_name: string;
    floor_name: string;
    project_name: string;
  }>(
    `select r.id, r.name, f.id as flat_id, f.name as flat_name,
       fl.name as floor_name, p.name as project_name
     from rooms r
     join flats f on f.id = r.flat_id
     join floors fl on fl.id = f.floor_id
     join projects p on p.id = fl.project_id
     where r.id = $1`,
    [roomId],
  );
  return r[0] ?? null;
}

export async function listTasks(roomId: string): Promise<TaskRow[]> {
  return rows<TaskRow>(
    `select id, name, done, note, position
     from tasks
     where room_id = $1
     order by position, created_at`,
    [roomId],
  );
}

// ---- writes that build structure from templates --------------------------

export async function createFloorWithFlats(projectId: string, floorName: string) {
  const posRows = await rows<{ pos: number }>(
    `select coalesce(max(position), -1) + 1 as pos from floors where project_id = $1`,
    [projectId],
  );
  const floorPos = posRows[0]?.pos ?? 0;

  const floorRows = await rows<{ id: string }>(
    `insert into floors (project_id, name, position) values ($1, $2, $3) returning id`,
    [projectId, floorName, floorPos],
  );
  const floorId = floorRows[0].id;

  for (let i = 0; i < FLATS_PER_FLOOR; i++) {
    await createStandardFlat(floorId, `Flat ${i + 1}`, i);
  }
  return floorId;
}

export async function createStandardFlat(
  floorId: string,
  flatName: string,
  position = 0,
) {
  const flatRows = await rows<{ id: string }>(
    `insert into flats (floor_id, name, position) values ($1, $2, $3) returning id`,
    [floorId, flatName, position],
  );
  const flatId = flatRows[0].id;

  const templates = standardFlatRooms();

  // Bulk-insert all rooms, get their ids back.
  const rParams: unknown[] = [];
  const rValues = templates.map((room, i) => {
    const b = i * 3;
    rParams.push(flatId, room.name, i);
    return `($${b + 1}, $${b + 2}, $${b + 3})`;
  });
  const roomRows = await rows<{ id: string; name: string }>(
    `insert into rooms (flat_id, name, position)
     values ${rValues.join(", ")} returning id, name`,
    rParams,
  );
  const idByName = new Map(roomRows.map((r) => [r.name, r.id]));

  // Bulk-insert every task across all rooms in one statement.
  const tParams: unknown[] = [];
  const tValues: string[] = [];
  let k = 0;
  for (const room of templates) {
    const roomId = idByName.get(room.name);
    if (!roomId) continue;
    room.tasks.forEach((name, i) => {
      const b = k * 3;
      tParams.push(roomId, name, i);
      tValues.push(`($${b + 1}, $${b + 2}, $${b + 3})`);
      k++;
    });
  }
  if (tValues.length) {
    await db().query(
      `insert into tasks (room_id, name, position) values ${tValues.join(", ")}`,
      tParams as never,
    );
  }
  return flatId;
}

export async function nextFlatInfo(floorId: string) {
  const r = await rows<{ pos: number }>(
    `select coalesce(max(position), -1) + 1 as pos from flats where floor_id = $1`,
    [floorId],
  );
  const pos = r[0]?.pos ?? 0;
  return { position: pos, name: `Flat ${pos + 1}` };
}

export async function insertRoom(flatId: string, name: string) {
  const r = await rows<{ pos: number }>(
    `select coalesce(max(position), -1) + 1 as pos from rooms where flat_id = $1`,
    [flatId],
  );
  const pos = r[0]?.pos ?? 0;
  await db().query(
    `insert into rooms (flat_id, name, position) values ($1, $2, $3)`,
    [flatId, name, pos] as never,
  );
}

export async function insertTask(roomId: string, name: string) {
  const r = await rows<{ pos: number }>(
    `select coalesce(max(position), -1) + 1 as pos from tasks where room_id = $1`,
    [roomId],
  );
  const pos = r[0]?.pos ?? 0;
  await db().query(
    `insert into tasks (room_id, name, position) values ($1, $2, $3)`,
    [roomId, name, pos] as never,
  );
}
