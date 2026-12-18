import test from "node:test";
import { GetAcessToken } from "../get-acess-token-service.ts";
import { AuthRepository } from "../auth-repository.ts";
import dbConn, { MOBILE } from "../../../database/connection/database-connection.ts";



test("Get-acess-token", async ()=>{
    try {

    const API_URL = process.env.API_URL!;

        const authRepository = new AuthRepository(dbConn, MOBILE);

    const getAcessToken = new GetAcessToken( API_URL,authRepository );


    const CLIENT_ID = process.env.CLIENT_Id!;
    const CLIENT_SECRET = process.env.CLIENT_SECRET!;

        const token =   await getAcessToken.getToken( CLIENT_ID, CLIENT_SECRET );
        console.log(token);
        
    } catch (error) {
        console.log(error);
    }
        

})