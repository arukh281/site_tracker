"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  createFloorWithFlats,
  createStandardFlat,
  nextFlatInfo,
  insertRoom,
  insertTask,
} from "@/lib/queries";

function str(fd: FormData, key: string) {
  return String(fd.get(key) ?? "").trim();
}

const refresh = () => revalidatePath("/", "layout");

// ---- sites (projects) ----------------------------------------------------

export async function addProject(fd: FormData) {
  const name = str(fd, "name");
  if (!name) return;
  await db().query(`insert into projects (name) values ($1)`, [name] as never);
  refresh();
}

export async function deleteProject(fd: FormData) {
  const id = str(fd, "id");
  if (!id) return;
  await db().query(`delete from projects where id = $1`, [id] as never);
  refresh();
  redirect("/");
}

// ---- floors --------------------------------------------------------------

export async function addFloor(fd: FormData) {
  const projectId = str(fd, "projectId");
  const name = str(fd, "name");
  if (!projectId || !name) return;
  await createFloorWithFlats(projectId, name);
  refresh();
}

export async function deleteFloor(fd: FormData) {
  const id = str(fd, "id");
  const projectId = str(fd, "projectId");
  if (!id) return;
  await db().query(`delete from floors where id = $1`, [id] as never);
  refresh();
  if (projectId) redirect(`/p/${projectId}`);
}

// ---- flats ---------------------------------------------------------------

export async function addFlat(fd: FormData) {
  const floorId = str(fd, "floorId");
  if (!floorId) return;
  const { name, position } = await nextFlatInfo(floorId);
  await createStandardFlat(floorId, name, position);
  refresh();
}

export async function deleteFlat(fd: FormData) {
  const id = str(fd, "id");
  const projectId = str(fd, "projectId");
  if (!id) return;
  await db().query(`delete from flats where id = $1`, [id] as never);
  refresh();
  if (projectId) redirect(`/p/${projectId}`);
}

// ---- rooms ---------------------------------------------------------------

export async function addRoom(fd: FormData) {
  const flatId = str(fd, "flatId");
  const name = str(fd, "name");
  if (!flatId || !name) return;
  await insertRoom(flatId, name);
  refresh();
}

export async function deleteRoom(fd: FormData) {
  const id = str(fd, "id");
  const flatId = str(fd, "flatId");
  if (!id) return;
  await db().query(`delete from rooms where id = $1`, [id] as never);
  refresh();
  if (flatId) redirect(`/f/${flatId}`);
}

// ---- tasks ---------------------------------------------------------------

export async function addTask(fd: FormData) {
  const roomId = str(fd, "roomId");
  const name = str(fd, "name");
  if (!roomId || !name) return;
  await insertTask(roomId, name);
  refresh();
}

export async function toggleTask(fd: FormData) {
  const id = str(fd, "id");
  if (!id) return;
  await db().query(`update tasks set done = not done where id = $1`, [id] as never);
  refresh();
}

export async function setTaskNote(fd: FormData) {
  const id = str(fd, "id");
  if (!id) return;
  const note = str(fd, "note");
  await db().query(`update tasks set note = $1 where id = $2`, [
    note || null,
    id,
  ] as never);
  refresh();
}

export async function deleteTask(fd: FormData) {
  const id = str(fd, "id");
  if (!id) return;
  await db().query(`delete from tasks where id = $1`, [id] as never);
  refresh();
}
