import axios, {
    type AxiosInstance,
    type InternalAxiosRequestConfig,
    type AxiosRequestConfig,
    type AxiosResponse,
    isAxiosError,
} from "axios";
import { type ITokenProvider } from "../modules/auth/contracts/ITokenProvider.ts";
import { GetAcessTokenFactory } from "../modules/auth/get-acess-token-factory.ts";

type ApiClientOptions = {
    tokenProvider?: ITokenProvider;
    baseURL?: string;
    source?: string;
};

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

class LazyTokenProvider implements ITokenProvider {
    private provider: ITokenProvider | null = null;

    getToken(force = false): Promise<string> {
        if (!this.provider) {
            this.provider = GetAcessTokenFactory.createTokenProvider();
        }
        return this.provider.getToken(force);
    }
}

class StaticTokenProvider implements ITokenProvider {
    private token: string;

    constructor(token: string) {
        this.token = token;
    }

    getToken(): Promise<string> {
        return Promise.resolve(this.token);
    }
}

export class ApiClient {
    private client: AxiosInstance;
    private tokenProvider: ITokenProvider;
    private source: string;
    private maxRetries: number = 3;
    private baseDelayMs = 500;

    constructor(input?: string | ApiClientOptions) {
        const options: ApiClientOptions = typeof input === "string" ? {} : (input ?? {});

        this.source = options.source ?? process.env.API_ORIGIN_NAME ?? 'erp_integration';
        this.tokenProvider = options.tokenProvider
            ?? (typeof input === "string" ? new StaticTokenProvider(input) : new LazyTokenProvider());

        this.client = axios.create({
            baseURL: options.baseURL ?? process.env.API_URL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
                source: this.source,
            },
        });

        this.client.interceptors.request.use(async (config) => {
            const token = await this.tokenProvider.getToken();
            config.headers.set('token', token);
            return config;
        });

        this.client.interceptors.response.use(
            (response) => response,
            async (error) => {
                if (!isAxiosError(error)) throw error;

                const config = error.config as RetryableRequestConfig | undefined;
                const isUnauthorized = error.response?.status === 401;

                if (isUnauthorized && config && !config._retry) {
                    config._retry = true;

                    const token = await this.tokenProvider.getToken(true);
                    config.headers.set('token', token);

                    return this.client.request(config);
                }

                throw error;
            }
        );
    }

    public async get<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.requestWithRetry<T>({ ...config, url, method: 'GET' });
    }

    public async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.requestWithRetry<T>({ ...config, url, method: 'POST', data });
    }

    public async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.requestWithRetry<T>({ ...config, url, method: 'PUT', data });
    }

    public async patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.requestWithRetry<T>({ ...config, url, method: 'PATCH', data });
    }

    public async delete<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.requestWithRetry<T>({ ...config, url, method: 'DELETE' });
    }

    private async requestWithRetry<T>(config: AxiosRequestConfig, retries: number = this.maxRetries): Promise<AxiosResponse<T>> {
        try {
            return await this.client.request<T>(config);
        } catch (error: any) {
            const status = error.response?.status;
            const isRetryable = status === 429 || status === 503 || error.code == 'ECONNABORTED';
            if (!isRetryable || retries <= 0) throw error;

            const retryAfter = Number(error?.response?.headers?.['retry-after']);
            const delayMs = retryAfter ? retryAfter * 1000
                : this.baseDelayMs * Math.pow(2, this.maxRetries - retries) + Math.random() * 100;

            await new Promise(res => setTimeout(res, delayMs));
            return this.requestWithRetry(config, retries - 1);
        }
    }
}
