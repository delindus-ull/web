import { defineAction } from 'astro:actions';
import * as h from './handlers';

export const server = {
  saveSection: defineAction({ accept: 'json', handler: h.saveSection }),
  saveGrado: defineAction({ accept: 'json', handler: h.saveGrado }),
  deleteGrado: defineAction({ accept: 'json', handler: h.deleteGrado }),
  reorderGrados: defineAction({ accept: 'json', handler: h.reorderGrados }),
};
