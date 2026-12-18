import { create } from "zustand";
import { persist } from "zustand/middleware";

/* Préférences d'interface — décorations indépendantes et désactivables.
   Persisté en localStorage (« ecm-ui »).
   NOTE : l'effet neige a été retiré — ce réglage pilote désormais
   uniquement le décor de Noël du héros (sapins, boules, cadeaux). */

type UIState = {
  /** Décor de Noël du héros (décoration indépendante) */
  decor: boolean;
  toggleDecor: () => void;
};

export const useUI = create<UIState>()(
  persist(
    (set) => ({
      decor: true,
      toggleDecor: () => set((s) => ({ decor: !s.decor })),
    }),
    { name: "ecm-ui" }
  )
);
