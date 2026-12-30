import { defineAction } from 'astro:actions';
import * as a from './actividades';
import * as h from './handlers';

export const server = {
  saveSection: defineAction({ accept: 'json', handler: h.saveSection }),
  saveGrado: defineAction({ accept: 'json', handler: h.saveGrado }),
  deleteGrado: defineAction({ accept: 'json', handler: h.deleteGrado }),
  reorderGrados: defineAction({ accept: 'json', handler: h.reorderGrados }),
  createActividad: defineAction({ accept: 'json', handler: a.createActividad }),
  updateActividad: defineAction({ accept: 'json', handler: a.updateActividad }),
  setPublicada: defineAction({ accept: 'json', handler: a.setPublicada }),
  deleteActividad: defineAction({ accept: 'json', handler: a.deleteActividad }),
  addFoto: defineAction({ accept: 'json', handler: a.addFoto }),
  updateFotoAlt: defineAction({ accept: 'json', handler: a.updateFotoAlt }),
  setEncuadre: defineAction({ accept: 'json', handler: a.setEncuadre }),
  reorderFotos: defineAction({ accept: 'json', handler: a.reorderFotos }),
  setPortada: defineAction({ accept: 'json', handler: a.setPortada }),
  deleteFoto: defineAction({ accept: 'json', handler: a.deleteFoto }),
  createSerie: defineAction({ accept: 'json', handler: a.createSerie }),
  updateSerie: defineAction({ accept: 'json', handler: a.updateSerie }),
  deleteSerie: defineAction({ accept: 'json', handler: a.deleteSerie }),
  getQuota: defineAction({ accept: 'json', handler: a.getQuota }),
};
