// The parts of moment-recur (no published types) that the app uses. Importing
// "moment-recur" adds recur() to every moment.
import "moment";

declare module "moment" {
  interface MomentRecur {
    every(units: number | string): MomentRecur;
    day(): MomentRecur;
    weeks(): MomentRecur;
    months(): MomentRecur;
    years(): MomentRecur;
    // Every date of the recurrence from start to end, inclusive, formatted.
    all(format: string): string[];
  }

  interface Moment {
    recur(end: Moment): MomentRecur;
  }
}
