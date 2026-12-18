import { type ITokenProvider } from "./contracts/ITokenProvider.ts";
import { type GetAcessToken } from "./get-acess-token-service.ts";

export class GetAcessTokenProvider implements ITokenProvider {
    private service: GetAcessToken;
    private clientId: string;
    private clientSecret: string;

    constructor(service: GetAcessToken, clientId: string, clientSecret: string) {
        this.service = service;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
    }

    getToken(force = false): Promise<string> {
        return this.service.getToken(this.clientId, this.clientSecret, { force });
    }
}
