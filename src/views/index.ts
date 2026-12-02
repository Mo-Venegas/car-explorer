import type { ViewKey } from '../state.ts';
import { vRoles } from './roles.ts';
import { vGallery } from './gallery.ts';
import { vSpeed } from './speed.ts';
import { vMap } from './map.ts';
import { vCompare } from './compare.ts';
import { vTable } from './table.ts';
import { vUpkeep } from './upkeep.ts';

/** Each view renders the current filtered list as an HTML string. */
export const VIEW_RENDERERS: Record<ViewKey, () => string> = {
  roles: vRoles,
  gallery: vGallery,
  speed: vSpeed,
  map: vMap,
  compare: vCompare,
  table: vTable,
  upkeep: vUpkeep,
};
