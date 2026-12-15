import createClient from "openapi-fetch";
import type { paths } from "./generated/schema";

// Every path, parameter, body and response is typed from the API's OpenAPI schema, so a
// contract change that breaks a caller fails `tsc`. Responses are trusted, not parsed: FastAPI
// already validates them against its Pydantic models.
// shortcut: same-origin "/api" with no dev proxy yet; the first UI that calls the API (#37)
// adds the Vite proxy that forwards /api to the FastAPI server.
export const api = createClient<paths>({ baseUrl: "/api" });
