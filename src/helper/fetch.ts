import { AnyAction, Dispatch } from "redux";
import { toast } from "react-toastify";
import { authHeaders, BASE_URL, CLEAR_LOADING, THROW_ERROR } from "../redux/types";

type Method = "POST" | "PATCH" | "DELETE" | "GET";

type Config = {
  route: string;
  dispatch: Dispatch<AnyAction>;
  method?: Method;
  body?: { [key: string]: unknown };
  excludeAuth?: boolean;
  // Gives up after this many milliseconds and handles it like a network error,
  // so a request the API never answers doesn't leave a form stuck loading.
  timeoutMs?: number;
  // Called instead of cb when the API answers with an error status (4xx/5xx),
  // with the reason it gave, if any. Without it, every answer goes to cb.
  onRefused?: (refusal: Refusal) => void;
};

export type Refusal = { status: number; reason?: string };

// The time limit for requests that save or load the user's data: long enough
// for a sleeping API dyno to wake (#83, #93, #96).
export const REQUEST_TIMEOUT_MS = 30000;

export function appFetch(
  { route, body, method, excludeAuth, dispatch, timeoutMs, onRefused }: Config,
  cb: (...args: unknown[]) => void
): Promise<void> {
  const headers = excludeAuth ? { "Content-Type": "application/json" } : authHeaders();
  // setTimeout rather than AbortSignal.timeout, so Cypress's cy.clock can drive it.
  const controller = timeoutMs ? new AbortController() : undefined;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : undefined;

  return fetch(`${BASE_URL()}/${route}`, { headers, method, body: JSON.stringify(body), signal: controller?.signal })
    .then(async (res) => {
      if (onRefused && !res.ok) {
        onRefused({ status: res.status, reason: await readReason(res) });
        return;
      }
      return res.json().then(cb);
    })
    .catch((e: Error) => handleError(e, dispatch))
    .finally(() => clearTimeout(timer));
}

// The reason in a refusal's body, if it has one. The API sends Rails
// validation errors as { message: [...] }; other shapes are { errors: [...] }
// or { errors: { field: [...] } }. A body that isn't JSON, such as the plain-text
// page a crashing test API sends with a 500, has no reason.
function readReason(res: Response): Promise<string | undefined> {
  return res
    .json()
    .then(reasonFrom)
    .catch(() => undefined);
}

export function reasonFrom(data: unknown): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  const { message, errors } = data as { message?: unknown; errors?: unknown };
  const messages = [...asMessages(message), ...asMessages(errors)];
  return messages.length ? messages.join(". ") : undefined;
}

function asMessages(value: unknown): string[] {
  if (typeof value === "string") return value.trim() ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(asMessages);
  if (value && typeof value === "object") {
    // { verb: ["can't be blank"] } → "Verb can't be blank", as Rails' full_messages reads.
    return Object.entries(value).flatMap(([field, msgs]) =>
      asMessages(msgs).map((m) => `${humanize(field)} ${m}`)
    );
  }
  return [];
}

const humanize = (field: string) => {
  const words = field.replace(/_id$/, "").replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const API_UNREACHABLE_MESSAGE = "Couldn't reach the server. Check your connection and try again.";

// A request that fails, times out or gets an answer that isn't JSON. The fixed
// toastId keeps repeated failures from stacking copies of the toast.
function handleError(e: Error, dispatch: Dispatch<AnyAction>) {
  toast(API_UNREACHABLE_MESSAGE, { type: "error", toastId: "api-unreachable" });
  dispatch(displayError("Something bad happened"));
  dispatch(clearLoading());
  console.error(e);
}

const displayError = (errors: string) => {
  return { type: THROW_ERROR, errors };
};

const clearLoading = () => {
  return { type: CLEAR_LOADING };
};
