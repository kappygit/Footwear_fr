interface FrappeErrorPayload {
  _server_messages?: unknown;
  message?: unknown;
  exception?: unknown;
  exc_type?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function cleanMessage(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.length === 0) {
    return undefined;
  }

  return value.replace(/<[^>]*>?/gm, '');
}

function parseServerMessages(value: unknown): string | undefined {
  let messages = value;
  if (typeof messages === 'string') {
    try {
      messages = JSON.parse(messages);
    } catch {
      return undefined;
    }
  }

  if (!Array.isArray(messages)) {
    return undefined;
  }

  for (const item of messages) {
    let parsedItem = item;
    if (typeof parsedItem === 'string') {
      try {
        parsedItem = JSON.parse(parsedItem);
      } catch {
        continue;
      }
    }

    if (isRecord(parsedItem)) {
      const message = cleanMessage(parsedItem.message);
      if (message) {
        return message;
      }
    }
  }

  return undefined;
}

function getResponse(error: unknown): { data: FrappeErrorPayload | undefined; status: number | undefined } {
  if (!isRecord(error) || !isRecord(error.response)) {
    return { data: undefined, status: undefined };
  }

  const response = error.response;
  return {
    data: isRecord(response.data) ? response.data : undefined,
    status: typeof response.status === 'number' ? response.status : undefined,
  };
}

export function parseFrappeError(error: unknown): string {
  if (typeof error === 'string') {
    return cleanMessage(error) ?? 'An unexpected error occurred';
  }

  const { data, status } = getResponse(error);
  if (data) {
    const serverMessage = parseServerMessages(data._server_messages);
    if (serverMessage) {
      return serverMessage;
    }

    const message = cleanMessage(data.message);
    if (message) {
      return message;
    }

    if (typeof data.exception === 'string') {
      const parts = data.exception.split(':');
      return parts.length > 1 ? parts.slice(1).join(':').trim() : data.exception;
    }

    if (typeof data.exc_type === 'string') {
      return data.exc_type;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return status === undefined
    ? 'Network error or backend unreachable'
    : `Server returned error status ${status}`;
}

export class ApiError extends Error {
  readonly userMessage: string;
  readonly status: number | undefined;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.userMessage = message;
    this.status = status;
  }
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError || error instanceof Error) {
    return error.message || fallback;
  }

  if (typeof error === 'string' && error.length > 0) {
    return error;
  }

  return fallback;
}
