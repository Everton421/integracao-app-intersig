import dbConn, { MOBILE } from "../../database/connection/database-connection.ts";
import { AuthRepository } from "./auth-repository.ts";
import { type ITokenProvider } from "./contracts/ITokenProvider.ts";
import { GetAcessToken } from "./get-acess-token-service.ts";
import { GetAcessTokenProvider } from "./token-provider.ts";

    export class GetAcessTokenFactory{
        static createServiceAcessToken (){
            const authRepository = new AuthRepository(dbConn, MOBILE);
            const API_URL = process.env.API_URL!;
                return new   GetAcessToken( API_URL, authRepository );
            }

        static createTokenProvider (): ITokenProvider {
            const clientId = process.env.CLIENT_ID;
            const clientSecret = process.env.CLIENT_SECRET;

            if(!clientId || !clientSecret) {
                throw new Error("não foi informado as credenciais da api (CLIENT_ID / CLIENT_SECRET)");
            }

            const service = this.createServiceAcessToken();
            return new GetAcessTokenProvider( service, clientId, clientSecret );
        }
    }