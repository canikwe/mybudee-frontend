import { toast } from "react-toastify";
import { reasonFrom, Refusal } from "./fetch";

// Shown when the API refuses a request without saying why.
export const FALLBACK_REASON = "Something went wrong on our end. Please try again.";

// Shown for a 404: the API answers "Not found" for a record that's gone or isn't
// the user's, which usually means the page is out of date.
export const NOT_FOUND_REASON = "It may have been deleted already. Reload the page to see the latest.";

// An error toast saying what didn't happen, then why (#96).
export function toastRefusal(whatFailed: string, { status, reason }: Refusal) {
  const why = status === 404 ? NOT_FOUND_REASON : (reason ?? FALLBACK_REASON);
  toast(
    <div>
      <strong>{whatFailed}</strong>
      <div>{why}</div>
    </div>,
    { type: "error" }
  );
}

// An appFetch callback that hands on the record the API sent back, or reports a
// refusal when the answer isn't one: contacts#create answers a failed save with
// 200 and { message }, so a success status alone doesn't mean it was saved.
export function ifRecord<T extends { id?: number }>(onRecord: (record: T) => void, onRefused: (r: Refusal) => void) {
  return (data: unknown) => {
    const record = data as T | undefined;
    if (record?.id) {
      onRecord(record);
    } else {
      onRefused({ status: 200, reason: reasonFrom(data) });
    }
  };
}
