export interface ILoteSerieLinkResolver {
    resolveErpCodeByMobileId(mobileCode: number): Promise<number>;
}
