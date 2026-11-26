import fs from 'fs/promises';
import path from 'path';

const CHECKPOINT_FILE = path.resolve( import.meta.dirname, '../../last_sync.json');

export class CheckpointService {
  static async getLastSync(): Promise<Date> {
    try {
      const data = await fs.readFile(CHECKPOINT_FILE, 'utf-8');
      return new Date(JSON.parse(data).lastSync);
    } catch {
      // Se não existir, busca de 1 hora atrás como padrão de segurança
      return new Date(Date.now() - 60 * 60 * 1000);
    }
  }

  static async setLastSync(date: Date = new Date()): Promise<void> {
    try {
      await fs.writeFile(CHECKPOINT_FILE, JSON.stringify({ lastSync: date.toISOString() }));
    } catch (err) {
      console.error("[!] Erro ao salvar checkpoint:", err);
    }
  }
}