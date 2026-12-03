export type StoryAct =
  | "BOOT" | "LOGO_REVEAL" | "ARRIVAL" | "PORTAL_INTERACTION"
  | "PORTAL_APPROACH" | "PORTAL_CROSSING" | "CONTENT_WORLD"
  | "RETURN_TRANSITION" | "CHARACTER_RETURN" | "KATANA_FINALE" | "CONTACT_IDLE";

export const unit = (value: number) => Math.max(0, Math.min(value, 1));
export const ramp = (value: number, start: number, end: number) => unit((value - start) / (end - start));
export const smooth = (value: number) => value * value * (3 - 2 * value);
export const through = (value: number, start: number, end: number) => smooth(ramp(value, start, end));
export const blend = (start: number, end: number, weight: number) => start + (end - start) * weight;

export function sceneAct(stage: "arrival" | "return", progress: number, gust: number): StoryAct {
  if (stage === "arrival") {
    if (progress >= .69) return "PORTAL_CROSSING";
    if (progress > .09) return "PORTAL_APPROACH";
    return gust > .22 ? "PORTAL_INTERACTION" : "ARRIVAL";
  }
  if (progress >= .96) return "CONTACT_IDLE";
  if (progress >= .51) return "KATANA_FINALE";
  return progress > .13 ? "CHARACTER_RETURN" : "RETURN_TRANSITION";
}
