export interface IReceiveDataService<TPayload = any> {

     receiveByEvent(payload: TPayload): Promise<{ success: boolean; message: string | null }>;

     receiveByCode?(code: number): Promise<{ success: boolean; message: string | null }>;

     syncByUpdatedAt?(updatedAt: string | Date): Promise<void>;
}