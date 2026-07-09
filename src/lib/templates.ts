/**
 * Default checklists per room type, taken from the site's work-sequence sketch.
 * These pre-fill every new flat so there's almost nothing to type.
 */
export type RoomTemplate = { name: string; tasks: string[] };

const HALL: string[] = [
  "Electrical",
  "Plaster",
  "False ceiling",
  "Tiling work",
  "Light fitting",
];

const KITCHEN: string[] = [
  "Electrical work",
  "Plumbing work",
  "Plaster",
  "Tiles",
  "Wood work",
  "Kitchen fittings",
];

const BEDROOM: string[] = [
  "Electrical work",
  "Plaster",
  "False ceiling",
  "Tiles",
];

const TOILET: string[] = [
  "Electrical work",
  "Plumber work",
  "Plaster",
  "Hole pack",
  "Waterproofing",
  "Tiles work",
  "Ceiling work",
  "CP fitting — Basin",
  "CP fitting — WC",
  "CP fitting — Shower",
];

/** A standard flat = 3 BHK + 3 toilet (from the sketch), 2 per floor. */
export function standardFlatRooms(): RoomTemplate[] {
  return [
    { name: "Hall / Living Room", tasks: HALL },
    { name: "Kitchen", tasks: KITCHEN },
    { name: "Bedroom 1", tasks: BEDROOM },
    { name: "Bedroom 2", tasks: BEDROOM },
    { name: "Bedroom 3", tasks: BEDROOM },
    { name: "Toilet 1", tasks: TOILET },
    { name: "Toilet 2", tasks: TOILET },
    { name: "Toilet 3", tasks: TOILET },
  ];
}

export const FLATS_PER_FLOOR = 2;
