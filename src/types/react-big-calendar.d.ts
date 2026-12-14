// The parts of react-big-calendar 1.x (no bundled types; @types/react-big-calendar
// stops at 1.16) that the calendar page uses.
declare module "react-big-calendar" {
  import { ComponentType, CSSProperties, SyntheticEvent } from "react";

  export type View = "month" | "week" | "work_week" | "day" | "agenda";

  export interface DateLocalizer {
    format(value: Date, format: string): string;
  }

  export function momentLocalizer(moment: unknown): DateLocalizer;

  export interface CalendarProps<TEvent extends object = object> {
    localizer: DateLocalizer;
    formats?: { dayRangeHeaderFormat?: (range: { start: Date; end: Date }) => string };
    events: TEvent[];
    startAccessor?: keyof TEvent | ((event: TEvent) => Date);
    endAccessor?: keyof TEvent | ((event: TEvent) => Date);
    titleAccessor?: keyof TEvent | ((event: TEvent) => string);
    defaultView?: View;
    views?: View[];
    popup?: boolean;
    selectable?: boolean | "ignoreEvents";
    onSelectEvent?: (event: TEvent, e: SyntheticEvent) => void;
    eventPropGetter?: (
      event: TEvent,
      start: Date,
      end: Date,
      isSelected: boolean
    ) => { className?: string; style?: CSSProperties };
  }

  export const Calendar: ComponentType<CalendarProps<any>>; // eslint-disable-line @typescript-eslint/no-explicit-any
}
