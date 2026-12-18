import test from "node:test";
import assert from "node:assert";
import { createServer } from "node:http";
import { ApiClient } from "../api-client.ts";
import { type ITokenProvider } from "../../modules/auth/contracts/ITokenProvider.ts";

function createServerFor(handler: (req: any, res: any) => void) {
    return createServer(handler);
}

async function listen(server: ReturnType<typeof createServerFor>) {
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : 0;
    return `http://127.0.0.1:${port}`;
}

function close(server: ReturnType<typeof createServerFor>) {
    return new Promise<void>((resolve) => server.close(() => resolve()));
}

test('ApiClient', async (t) => {
    await t.test('resolve o token antes de cada request', async () => {
        let calls = 0;
        const tokens: string[] = [];
        const provider: ITokenProvider = {
            async getToken() {
                calls++;
                return `token-${calls}`;
            },
        };
        const server = createServerFor((req, res) => {
            tokens.push(String(req.headers.token));
            res.statusCode = 200;
            res.setHeader('content-type', 'application/json');
            res.end(JSON.stringify({ ok: true }));
        });
        const baseURL = await listen(server);
        const client = new ApiClient({ tokenProvider: provider, baseURL });

        try {
            await client.get('/a');
            await client.get('/b');

            assert.deepEqual(tokens, ['token-1', 'token-2']);
        } finally {
            await close(server);
        }
    });

    await t.test('renova o token e repete a request em 401', async () => {
        let valid = false;
        let forceCalls = 0;
        const provider: ITokenProvider = {
            async getToken(force = false) {
                if (force) {
                    forceCalls++;
                    valid = true;
                }
                return valid ? 'valid-token' : 'expired-token';
            },
        };
        const attempts: string[] = [];
        const server = createServerFor((req, res) => {
            const token = String(req.headers.token);
            attempts.push(token);
            if (token === 'valid-token') {
                res.statusCode = 200;
                res.setHeader('content-type', 'application/json');
                res.end(JSON.stringify({ ok: true }));
                return;
            }
            res.statusCode = 401;
            res.end(JSON.stringify({ message: 'unauthorized' }));
        });
        const baseURL = await listen(server);
        const client = new ApiClient({ tokenProvider: provider, baseURL });

        try {
            const response = await client.get<{ ok: boolean }>('/marcas');

            assert.equal(response.status, 200);
            assert.equal(response.data.ok, true);
            assert.deepEqual(attempts, ['expired-token', 'valid-token']);
            assert.equal(forceCalls, 1);
        } finally {
            await close(server);
        }
    });

    await t.test('nao repete indefinidamente se o 401 persistir', async () => {
        let forceCalls = 0;
        const provider: ITokenProvider = {
            async getToken(force = false) {
                if (force) forceCalls++;
                return 'invalid-token';
            },
        };
        let attempts = 0;
        const server = createServerFor((_req, res) => {
            attempts++;
            res.statusCode = 401;
            res.end(JSON.stringify({ message: 'unauthorized' }));
        });
        const baseURL = await listen(server);
        const client = new ApiClient({ tokenProvider: provider, baseURL });

        try {
            await assert.rejects(() => client.get('/marcas'));
            assert.equal(attempts, 2);
            assert.equal(forceCalls, 1);
        } finally {
            await close(server);
        }
    });
});
