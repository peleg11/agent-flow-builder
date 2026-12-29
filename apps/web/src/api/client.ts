import createClient from "openapi-fetch";
import type { paths } from "./generated/schema";

// Every path, parameter, body and response is typed from the API's OpenAPI schema, so a
// contract change that breaks a caller fails `tsc`. Responses are trusted, not parsed: FastAPI
// already validates them against its Pydantic models.
// The dev server proxies "/api" to the API (vite.config.ts).
export const api = createClient<paths>({ baseUrl: "/api" });
