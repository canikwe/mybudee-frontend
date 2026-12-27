import { toast } from "react-toastify";
import { reasonFrom, Refusal } from "./fetch";

export const FALLBACK_REASON = "Something went wrong on our end. Please try again.";

// The API also answers 404 for another user's record, but an out-of-date page is
// the likelier cause.
export const NOT_FOUND_REASON = "It may have been deleted already. Reload the page to see the latest.";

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

// contacts#create answers a failed save with 200 and { message }, so a success
// status alone doesn't mean the record was saved.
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
