import type {
  ApiErrorBody,
  CreateDonationRequest,
  CreateDonationResponse,
  DonationView,
  HealthResponse,
  MessagesResponse,
} from '@shared/types';

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors?: Record<string, string>;

  constructor(message: string, status = 0, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const fallbackError = 'پرنک بود متاسفانه ما درگاه پرداخت نداریم. ولی اگه خیلی اصرار دارید میتونید به شماره شبا IR38 0560 0806 8000 5299 1830 02 به نام نگار حاتمی و مهدی جان نثاری مبلغی رو برای حمایت از ما واریز کنید. مرسی!';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? {'Content-Type': 'application/json'} : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(fallbackError);
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const body = (data ?? {}) as Partial<ApiErrorBody>;
    throw new ApiError(
      typeof body.error === 'string' && body.error ? body.error : fallbackError,
      response.status,
      body.fieldErrors,
    );
  }

  return data as T;
}

export const donationsApi = {
  health: () => request<HealthResponse>('/api/health'),

  messages: () => request<MessagesResponse>('/api/messages?limit=12'),

  create: (body: CreateDonationRequest) =>
    request<CreateDonationResponse>('/api/donations', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  get: (id: string) =>
    request<{donation: DonationView}>(`/api/donations/${encodeURIComponent(id)}`),

  completeDemo: (id: string) =>
    request<{donation: DonationView}>(
      `/api/donations/${encodeURIComponent(id)}/demo-complete`,
      {method: 'POST'},
    ),

  cancel: (id: string) =>
    request<{donation: DonationView}>(`/api/donations/${encodeURIComponent(id)}/cancel`, {
      method: 'POST',
    }),
};
