export interface ITokenProvider {
    /**
     * Retorna um token de acesso valido.
     * @param force quando `true`, ignora o cache do banco e solicita um token novo.
     */
    getToken(force?: boolean): Promise<string>;
}
