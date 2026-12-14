"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Dropdown, DropdownItemProps } from "semantic-ui-react";
import { filterCalendar } from "../redux/actions";
import { useAppDispatch } from "../redux/hooks";
import { CalendarFilter } from "../redux/reducers/reminders";

const calendarPriorityOptions: (DropdownItemProps & { value: CalendarFilter })[] = [
  { key: "High", text: "High", value: 1, label: { color: "red", empty: true, circular: true } },
  { key: "Medium", text: "Medium", value: 2, label: { color: "orange", empty: true, circular: true } },
  { key: "Low", text: "Low", value: 3, label: { color: "blue", empty: true, circular: true } },
  { key: "None", text: "None", value: 4, label: { color: "grey", empty: true, circular: true } },
  { key: "All", text: "All", value: "", label: { color: "black", empty: true, circular: true } },
];

// The calendar's priority filter. As in the old app, it only shows on /calendar.
const Filter = () => {
  const dispatch = useAppDispatch();
  const pathname = usePathname();

  const handleChange = (_e: React.MouseEvent, { value }: DropdownItemProps) =>
    dispatch(filterCalendar(value as CalendarFilter));

  return (
    <div className="filter">
      {pathname === "/calendar" ? (
        <Dropdown text="Filter Reminders" icon="filter" pointing="top right">
          <Dropdown.Menu>
            <Dropdown.Header icon="tags" content="Priority Level" />
            <Dropdown.Menu scrolling>
              {calendarPriorityOptions.map((option) => (
                <Dropdown.Item onClick={handleChange} {...option} key={option.value} />
              ))}
            </Dropdown.Menu>
          </Dropdown.Menu>
        </Dropdown>
      ) : null}
    </div>
  );
};

export default Filter;
