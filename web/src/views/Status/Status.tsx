import React, { useEffect, useState } from "react";
import { Header, Label, Segment, Table } from "semantic-ui-react";
import { BASE_URL } from "../../redux/types";

type ApiStatus = { environment: string; commit: string; database: string };
type ApiState = { state: "checking" } | { state: "up"; data: ApiStatus } | { state: "down" };

export const STATUS_TIMEOUT_MS = 5000;

const statusUrl = (base: string | undefined) => {
  if (!base) return undefined;
  try {
    return `${new URL(base, window.location.origin).origin}/status`;
  } catch {
    return undefined;
  }
};

const Row = ({ name, value, mono }: { name: string; value: string; mono?: boolean }) => (
  <Table.Row>
    <Table.Cell>{name}</Table.Cell>
    <Table.Cell textAlign="right">{mono ? <code>{value}</code> : value}</Table.Cell>
  </Table.Row>
);

const Status = () => {
  const base = BASE_URL();
  const url = statusUrl(base);
  // With no usable API address the API is down from the start, with no request.
  const [api, setApi] = useState<ApiState>(url ? { state: "checking" } : { state: "down" });

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), STATUS_TIMEOUT_MS);
    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: ApiStatus) => !cancelled && setApi({ state: "up", data }))
      .catch(() => !cancelled && setApi({ state: "down" }))
      .finally(() => clearTimeout(timeout));
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [url]);

  return (
    <div className="wrapper">
      <Header as="h1">Status</Header>

      <Segment>
        <Header as="h3">This site</Header>
        <Table basic="very" compact unstackable>
          <Table.Body>
            <Row name="Environment" value={process.env.REACT_APP_ENV || process.env.NODE_ENV} />
            <Row name="Commit" value={process.env.REACT_APP_COMMIT_REF || "unknown"} mono />
            <Row name="API address" value={base || "not set"} mono />
          </Table.Body>
        </Table>
      </Segment>

      <Segment>
        <Header as="h3">
          API{" "}
          {api.state === "up" && <Label color="green">Up</Label>}
          {api.state === "down" && <Label color="red">Down</Label>}
          {api.state === "checking" && <Label>Checking</Label>}
        </Header>
        {api.state === "up" && (
          <Table basic="very" compact unstackable>
            <Table.Body>
              <Row name="Environment" value={api.data.environment} />
              <Row name="Commit" value={api.data.commit} mono />
              <Row name="Database" value={api.data.database} />
            </Table.Body>
          </Table>
        )}
        {api.state === "down" && <p>Couldn&apos;t reach the API at its /status address.</p>}
      </Segment>
    </div>
  );
};

export default Status;
