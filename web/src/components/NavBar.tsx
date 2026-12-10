"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, Dropdown, Modal, Label, Icon, Popup, Feed } from "semantic-ui-react";
import { isEmpty } from "lodash";
import { logoutUser } from "../redux/actions";
import ContactForm from "./ContactForm";
import { formatReminderToast } from "../helper/functions";
import { Reminder } from "../_models/Reminder.model";
import { User } from "../_models/User.model";
import { useAppDispatch, useAppSelector } from "../redux/hooks";

const NavBar = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.user) as User | Record<string, never>;
  const contacts = useAppSelector((state) => state.contacts);
  const reminders: Reminder[] = useAppSelector((state) => state.reminders).filter(
    (r: Reminder) => r.match && !r.snoozed
  );

  const handleOpen = () => setModalOpen(true);

  const handleClose = () => setModalOpen(false);

  const newContactForm = () => {
    return (
      <Modal open={modalOpen} onClose={handleClose}>
        <ContactForm handleClose={handleClose} />
      </Modal>
    );
  };

  const avatar = () => {
    const { first_name, last_name } = user as User;
    return (
      <span>
        <Label size="large" color="yellow" circular>
          {`${first_name.slice(0, 1)}${last_name.slice(0, 1)}`}
        </Label>
      </span>
    );
  };

  const logout = () => {
    localStorage.clear();
    dispatch(logoutUser());
  };

  return (
    <nav>
      <Menu inverted stackable>
        {!isEmpty(user) ? (
          <React.Fragment>
            <Menu.Item name="home" as={Link} href="/">
              <Icon name="leaf" size="big" color="green" />
            </Menu.Item>

            <Menu.Item header>myBudee</Menu.Item>

            <Menu.Menu position="right">
              <Menu.Item name="home" as={Link} href="/friends">
                <Icon name="group" size="large" />
              </Menu.Item>

              <Menu.Item name="calendar" as={Link} href="/calendar">
                <Icon name="calendar" size="large" />
              </Menu.Item>

              <Menu.Item name="notifications">
                <span>
                  {reminders.length ? (
                    <Popup
                      header="Notifications"
                      content="Multiple events can trigger a popup"
                      on={["hover", "click"]}
                      trigger={
                        <div>
                          <Icon name="bell" size="large" />
                          <Label color="red" floating circular size="mini">
                            {reminders.length}
                          </Label>
                        </div>
                      }
                    >
                      <Feed>
                        <h4>Don&apos;t forget to</h4>
                        {reminders.map((r) => (
                          <Feed.Event key={r.id}>
                            <Feed.Label icon="bell outline" />
                            <Feed.Content>
                              <Feed.Summary content={formatReminderToast(r, contacts)} date="Today" />
                            </Feed.Content>
                          </Feed.Event>
                        ))}
                      </Feed>
                    </Popup>
                  ) : (
                    <Popup content="All done for today!" trigger={<Icon name="bell" size="large" />} />
                  )}
                </span>
              </Menu.Item>
              <Dropdown trigger={avatar()} pointing="top right" icon={null}>
                <Dropdown.Menu>
                  <Dropdown.Item as={Link} href="/profile/edit">
                    Edit Profile
                  </Dropdown.Item>
                  <Dropdown.Item onClick={handleOpen}>New Contact</Dropdown.Item>
                  <Dropdown.Item onClick={logout}>Logout</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </Menu.Menu>
          </React.Fragment>
        ) : (
          <Menu.Item header>
            <h2>myNetwork</h2>
          </Menu.Item>
        )}
      </Menu>
      {newContactForm()}
    </nav>
  );
};

export default NavBar;
