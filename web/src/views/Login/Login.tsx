"use client";

import React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Segment, Button, Divider, Grid } from "semantic-ui-react";
import { authenticatingUser } from "../../redux/actions";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";

// Read by screen readers, not shown on screen.
const VISUALLY_HIDDEN: React.CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
};

interface FormInput {
  username: string;
  password: string;
}

const Login = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput>();

  const dispatch = useAppDispatch();
  // True while the login request runs; the form stays on the page so a failed
  // login keeps what was typed and shows its toast.
  const loading = useAppSelector((state) => state.loading);
  const onSubmit = (formFields: FormInput) => dispatch(authenticatingUser({ user: formFields }));

  return (
    <div className="wrapper backImage">
      <Grid centered textAlign="left">
        <Grid.Row>
          <h1>Log In</h1>
        </Grid.Row>
        <Grid.Row>
          <Segment id="login">
            <Grid columns={2} relaxed="very" stackable>
              <Grid.Column>
                <form className="ui form" onSubmit={handleSubmit(onSubmit)} aria-busy={loading}>
                  <div className="required field">
                    <label htmlFor="username">Username: </label>
                    <input
                      {...register("username", { required: true })}
                      type="text"
                      name="username"
                      id="username"
                      readOnly={loading}
                    />
                    {errors.username && <p role="alert">Username is required</p>}
                  </div>

                  <div className="required field">
                    <label htmlFor="password">Password: </label>
                    <input
                      {...register("password", { required: true })}
                      type="password"
                      name="password"
                      id="password"
                      readOnly={loading}
                    />
                    {errors.password && <p role="alert">Password is required</p>}

                    <br />
                  </div>
                  <button
                    className={`ui button primary${loading ? " loading disabled" : ""}`}
                    type="submit"
                    disabled={loading}
                  >
                    Login
                  </button>
                </form>
                {/* The spinner says nothing to screen readers; this does. It sits
                    outside the aria-busy form, which some screen readers keep
                    quiet until loading ends. */}
                <span role="status" style={VISUALLY_HIDDEN}>
                  {loading ? "Logging in" : ""}
                </span>
              </Grid.Column>
              <Grid.Column textAlign="center" verticalAlign="middle">
                <Button content="Sign Up" as={Link} href="/signup" icon="signup" size="big" disabled={loading} />
              </Grid.Column>
            </Grid>
            <Divider vertical>Or</Divider>
          </Segment>
        </Grid.Row>
      </Grid>
    </div>
  );
};

export default Login;
