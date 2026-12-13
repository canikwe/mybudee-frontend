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
};

export function appFetch(
  { route, body, method, excludeAuth, dispatch, timeoutMs }: Config,
  cb: (...args: unknown[]) => void
) {
  const headers = excludeAuth ? { "Content-Type": "application/json" } : authHeaders();
  // setTimeout rather than AbortSignal.timeout, so Cypress's cy.clock can drive it.
  const controller = timeoutMs ? new AbortController() : undefined;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : undefined;

  fetch(`${BASE_URL()}/${route}`, { headers, method, body: JSON.stringify(body), signal: controller?.signal })
    .then((res) => res.json())
    .then(cb)
    .catch((e: Error) => handleError(e, dispatch))
    .finally(() => clearTimeout(timer));
}

const API_UNREACHABLE_MESSAGE = "Couldn't reach the server. Check your connection and try again.";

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
