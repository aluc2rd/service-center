import axios, { AxiosError } from 'axios';

/** Ошибка API: понятный текст + HTTP-статус (нужен для 404 в карточке). */
export class ApiError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ErrorPayload {
  error?: string;
  message?: string;
  errors?: Record<string, string[]>;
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

      return Promise.reject(
        new ApiError(
          payload?.error ?? validation ?? payload?.message ?? 'Ошибка сервера',
          error.response.status,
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
