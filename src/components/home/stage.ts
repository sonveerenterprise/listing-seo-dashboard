/** One running scene. tick draws a frame if the scene is on screen, measure reads sizes again after a change, dispose frees its memory. */
export type Stage = { tick(now: number, scrollY: number): void; measure(): void; dispose(): void };
