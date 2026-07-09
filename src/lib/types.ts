export type ProjectRow = {
  id: string;
  name: string;
  created_at: string;
  total: number;
  done: number;
};

export type FlatRow = {
  id: string;
  name: string;
  position: number;
  floor_id: string;
  floor_name: string;
  floor_position: number;
  total: number;
  done: number;
};

export type RoomRow = {
  id: string;
  name: string;
  position: number;
  total: number;
  done: number;
};

export type TaskRow = {
  id: string;
  name: string;
  done: boolean;
  note: string | null;
  position: number;
};
