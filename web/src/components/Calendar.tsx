"use client";

import React, { useState } from "react";
import { Calendar as BigCalendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import { Modal, Button, Segment } from "semantic-ui-react";
import ReminderForm from "./ReminderForm";
import ReminderShow from "./ReminderShow";
import DeleteConfirmation from "./DeleteConfirmation";
import Filter from "./Filter";
import { formatReminderToast } from "../helper/functions";
import { useAppSelector } from "../redux/hooks";
import { ReminderOccurrence } from "../_models/Reminder.model";
import "react-big-calendar/lib/css/react-big-calendar.css";

const localizer = momentLocalizer(moment);

// The week view's title, as 0.20 wrote it: "June 11 - 17" (1.x uses an en dash).
const formats = {
  dayRangeHeaderFormat: ({ start, end }: { start: Date; end: Date }) =>
    `${moment(start).format("MMMM DD")} - ${moment(end).format(moment(start).isSame(end, "month") ? "DD" : "MMMM DD")}`,
};

// A dated reminder as the calendar shows it: "Text Katherine".
type CalendarEvent = ReminderOccurrence & { full_msg: string };

const priorityColor = (priority: number) => {
  switch (priority) {
    case 1:
      return "red";
    case 2:
      return "orange";
    case 3:
      return "blue";
    case 4:
      return "grey";
    default:
      return "blue";
  }
};

// Events are plain text in the priority's colour, not rbc's filled boxes.
const eventStyleGetter = (e: CalendarEvent) => ({
  style: {
    backgroundColor: "unset",
    borderRadius: "0px",
    opacity: 0.8,
    color: priorityColor(e.priority),
    border: "0px",
    display: "block",
    margin: "1px",
  },
});

const Calendar = () => {
  const loading = useAppSelector((state) => state.loading);
  const recurringReminders = useAppSelector((state) => state.recurringReminders);
  const calendarFilter = useAppSelector((state) => state.calendarFilter);
  const contacts = useAppSelector((state) => state.contacts);

  const [modalOpen, setModalOpen] = useState(false);
  const [featuredEvent, setFeaturedEvent] = useState<CalendarEvent | null>(null);
  const [editForm, setEditForm] = useState(false);

  const handleOpen = (event: CalendarEvent) => {
    setModalOpen(true);
    setFeaturedEvent(event);
  };
  const handleClose = () => {
    setModalOpen(false);
    setEditForm(false);
  };

  const events: CalendarEvent[] = recurringReminders
    .filter((r) => calendarFilter === "" || r.priority === calendarFilter)
    .map((r) => ({ ...r, full_msg: formatReminderToast(r, contacts) }));

  if (loading) {
    return <h1>Loading...</h1>;
  }

  return (
    <div className="wrapper calendar">
      <div className="calendar-header">
        <h1>Calendar</h1>
        {/* A <div> inside a <p>, as in the old app: the <p>'s margin is part of the layout. */}
        <p>
          <Filter />
        </p>
      </div>

      <BigCalendar
        localizer={localizer}
        formats={formats}
        events={events}
        startAccessor="start"
        endAccessor="start"
        titleAccessor="full_msg"
        defaultView="month"
        views={["month", "day", "week"]}
        popup
        selectable
        onSelectEvent={(event: CalendarEvent) => handleOpen(event)}
        eventPropGetter={eventStyleGetter}
      />

      <Modal open={modalOpen} onClose={handleClose} size="small">
        {featuredEvent && !editForm ? (
          <Segment>
            <ReminderShow reminder={featuredEvent} handleClose={handleClose} />
            <Button content="Edit Reminder" onClick={() => setEditForm(true)} />
            <DeleteConfirmation reminder={featuredEvent} handleClose={handleClose} />
          </Segment>
        ) : featuredEvent ? (
          // The old app passed contact={null} here, and the form's contact.name
          // threw, which blanked the app (#54). Pass the reminder's friend, as
          // the friend page's edit form does.
          <ReminderForm
            contact={contacts.find((c) => c.id === featuredEvent.contact_id) ?? null}
            title={"Update reminder!"}
            reminder={featuredEvent}
            handleClose={handleClose}
          />
        ) : null}
      </Modal>
    </div>
  );
};

export default Calendar;
