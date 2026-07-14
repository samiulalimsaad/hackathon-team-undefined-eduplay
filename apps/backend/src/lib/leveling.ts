/** Centralized leveling policy: 100 XP per level, starting at level 1. */
export const levelForXp = (xp: number): number => Math.floor(xp / 100) + 1;
