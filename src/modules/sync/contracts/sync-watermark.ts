export type SyncStatus = 'PENDENTE' | 'EM_ANDAMENTO' | 'OK' | 'FALHA';

export interface SyncWatermark {
    id: number;
    tabela_origem: string;
    ultimo_sucesso_em: string | null;
    ultima_tentativa_em: string | null;
    ultima_falha_em: string | null;
    status: SyncStatus;
    tentativas: number;
    ultimo_erro: string | null;
    created_at: string;
    updated_at: string;
}
