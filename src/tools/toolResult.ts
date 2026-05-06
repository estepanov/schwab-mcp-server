import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

export function jsonToolResult<T>(data: T): CallToolResult {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function errorToolResult(error: unknown): CallToolResult {
  const message =
    error instanceof Error
      ? `${error.name}: ${error.message}`
      : typeof error === "string"
        ? error
        : JSON.stringify(error);

  return {
    isError: true,
    content: [
      {
        type: "text",
        text: message,
      },
    ],
  };
}

export async function runJsonTool<T>(handler: () => Promise<T> | T): Promise<CallToolResult> {
  try {
    return jsonToolResult<T>(await handler());
  } catch (error) {
    return errorToolResult(error);
  }
}
