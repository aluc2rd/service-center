import axios, { AxiosError } from 'axios';

/** Ошибка API: понятный текст + HTTP-статус (нужен для 404 в карточке). */
export class ApiError extends Error {
  readonly status: number | null;
  readonly field: string | null;
  readonly constraint: string | null;
  readonly sqlState: string | null;

  constructor(
    message: string,
    status: number | null = null,
    field: string | null = null,
    constraint: string | null = null,
    sqlState: string | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.field = field;
    this.constraint = constraint;
    this.sqlState = sqlState;
  }
}

interface ErrorPayload {
  error?: string;
  message?: string;
  errors?: Record<string, string[]>;
  field?: string | null;
  constraint?: string | null;
  sqlstate?: string | null;
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 10000,
  headers: { Accept: 'application/json' },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ErrorPayload>) => {
    if (error.response) {
      const payload = error.response.data;
      const validation = payload?.errors ? Object.values(payload.errors)[0]?.[0] : undefined;
      const validationField = payload?.errors ? Object.keys(payload.errors)[0] : null;

      return Promise.reject(
        new ApiError(
          payload?.error ?? validation ?? payload?.message ?? 'Ошибка сервера',
          error.response.status,
          payload?.field ?? validationField ?? null,
          payload?.constraint ?? null,
          payload?.sqlstate ?? null,
        ),
      );
    }

    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new ApiError('Превышено время ожидания ответа'));
    }

    return Promise.reject(new ApiError('Нет связи с сервером'));
  },
);

export default apiClient;
