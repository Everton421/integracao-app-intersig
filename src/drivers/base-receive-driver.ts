import { type IReceiveDataService } from "../contracts/IReceiveDataService.ts";

export abstract class BaseReceiveDriver<TPayload, TContext = void> implements IReceiveDataService<TPayload> {

        async receiveByEvent(payload: TPayload): Promise<{ success: boolean; message: string | null }> {
                this.validate(payload);
                const context = await this.resolveDependencies(payload);
                await this.applyToErp(payload, context);
                return { success: true, message: this.buildSuccessMessage(payload) };
        }

        protected validate(_payload: TPayload): void { }

        protected async resolveDependencies(_payload: TPayload): Promise<TContext> {
                return undefined as TContext;
        }

        protected abstract applyToErp(payload: TPayload, context: TContext): Promise<void>;

        protected buildSuccessMessage(_payload: TPayload): string {
                return 'Registro recebido com sucesso.';
        }
}