import axios, { isAxiosError } from "axios";
import { type IAuthRepository } from "./contracts/IAuthRepository.ts";
import { DateService } from "../../utils/date.ts";

type responseAcessToken = { 
    access_token: string,
    token_type : string,
    expires_in:number
}

const TOKEN_EXPIRY_BUFFER_MS = 5 * 60 * 1000;

export class GetAcessToken{
    private authUrl:string
    private authRepository: IAuthRepository
    private dateService: DateService
    
    constructor(authUrl:string, authRepository: IAuthRepository ){
         this.authUrl = authUrl; 
         this.authRepository = authRepository; 
         this.dateService = new DateService();
    }

   public async getToken(clientId:  string , clientSecret: string, options: { force?: boolean } = {} ):Promise<string>{

            // 1- consultar o acess token no banco de dados
            // 2 - se existir, verificar a validade e obter token novo caso necessario.
            // 3 - se nao existir, obter um token novo
            // force=true ignora o cache do banco e sempre solicita um token novo (usado no retry de 401)

           if(options.force){
                return await this.getAndSaveAcesstoken( clientId, clientSecret );
           }

           const dataAcessToken = await this.authRepository.getAcessTokenById(1);
           const tokenSaved = dataAcessToken[0];

           if(tokenSaved){
                const expiresAt = new Date(tokenSaved.expires_at).getTime();

                if(!Number.isNaN(expiresAt) && expiresAt - TOKEN_EXPIRY_BUFFER_MS > Date.now()){
                     return tokenSaved.token;
                }
           }
             
              // token nao registrado ou expirado, obtendo novo token...
                return await this.getAndSaveAcesstoken( clientId,clientSecret );
    }

     private async getApiAcessToken(clientId:  string , clientSecret: string ){
            try {
                const response = await axios.post<responseAcessToken>(this.authUrl+`oauth/token`, {
                         grant_type : "client_credentials",
                         client_id: clientId,
                         client_secret: clientSecret
                },
                )
                return response.data;

            } catch (error) {
                const erro = isAxiosError(error) ? error.response?.data : error  
                    throw new Error(`Erro ao obter o token de acesso da api: `+JSON.stringify(erro) );
            }
    }

    private async getAndSaveAcesstoken(clientId:  string , clientSecret: string){
             const dataAcessToken =   await this.getApiAcessToken( clientId, clientSecret )
             const expires_at =  new Date( Date.now() +  dataAcessToken.expires_in * 1000 ) ;
                                 
                                await this.authRepository.upInsert({
                                          expires_in:  Number(dataAcessToken.expires_in)  ,
                                        token: dataAcessToken.access_token,
                                        token_type: dataAcessToken.token_type,
                                        expires_at: this.dateService.formatarDataHora(expires_at),
                                    })
                            
                   return dataAcessToken.access_token
    }

}