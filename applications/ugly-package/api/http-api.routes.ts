import {
  ForbiddenErrorResponseDto,
  InternalServerErrorResponseDto,
  UnauthorizedErrorResponseDto,
} from "@voyzu/toolkit/errors/schemas";
import { RawRequestResponseDto } from "../modules/ugly/types";

const loadHandlers = () => import("../modules/ugly/http.handlers.ts");

export const httpApiRoutes = {
  "ugly-package.ugly.rawRequestResponse": {
    method: "GET",
    path: "/ugly-package/raw-request-response",
    caption: "Raw Request / Response",
    description: "Returns a demonstration snapshot of the raw Next.js request and response.",
    loadHandler: () => loadHandlers().then((module) => module.handleRawRequestResponse),
    
    
    responses: {
      "200": {
        description: "The request and response demonstration snapshot.",
        body: RawRequestResponseDto,
      },
      "401": {
        description: "Authentication failed.",
        body: UnauthorizedErrorResponseDto,
      },
      "403": {
        description: "Access is forbidden.",
        body: ForbiddenErrorResponseDto,
      },
      "500": {
        description: "An unexpected server error occurred.",
        body: InternalServerErrorResponseDto,
      },
    },
  },
} as const;
