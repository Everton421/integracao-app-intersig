import mysql, { type ResultSetHeader } from "mysql2/promise";
import { type IRepository } from "../../contracts/IRepository.ts";
import { type CadVeic } from "./contracts/cad-veic.ts";
import { type table_enviados } from "../../contracts/table-enviados.ts";

export class VehicleRepository implements IRepository<CadVeic> {
  private connection: mysql.Pool;
  private mobileDatabase: string;
  private publicDatabase: string;

  constructor(connection: mysql.Pool, mobileDatabase: string, publicDatabase: string) {
    this.connection = connection;
    this.mobileDatabase = mobileDatabase;
    this.publicDatabase = publicDatabase;
  }

  async findSyncedByErpCode(idRegistro: number): Promise<table_enviados[]> {
    const sql = `SELECT * FROM ${this.mobileDatabase}.veiculos_enviados WHERE codigo_sistema = ?;`;
    const [result] = await this.connection.query(sql, [String(idRegistro)]);
    return result as table_enviados[];
  }

  async findErpByCode(idRegistro: number): Promise<CadVeic[]> {
    const sql = `SELECT
      v.*,
      DATE_FORMAT(v.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
      DATE_FORMAT(v.ULT_ATENDIMENTO, '%Y-%m-%d') AS ULT_ATENDIMENTO,
      DATE_FORMAT(v.ULT_REVISAO, '%Y-%m-%d') AS ULT_REVISAO,
      DATE_FORMAT(v.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD
    FROM ${this.publicDatabase}.cad_veic v
    WHERE v.CODIGO = ?;`;
    const [result] = await this.connection.query(sql, [idRegistro]);
    return result as CadVeic[];
  }

  async findAll(): Promise<CadVeic[]> {
    const sql = `SELECT
      v.*,
      DATE_FORMAT(v.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
      DATE_FORMAT(v.ULT_ATENDIMENTO, '%Y-%m-%d') AS ULT_ATENDIMENTO,
      DATE_FORMAT(v.ULT_REVISAO, '%Y-%m-%d') AS ULT_REVISAO,
      DATE_FORMAT(v.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD
    FROM ${this.publicDatabase}.cad_veic v;`;
    const [result] = await this.connection.query(sql);
    return result as CadVeic[];
  }

  async deleteSyncedByErpCode(idRegistro: number): Promise<ResultSetHeader> {
    const [result] = (await this.connection.query(
      `DELETE FROM ${this.mobileDatabase}.veiculos_enviados WHERE codigo_sistema = ?;`,
      [idRegistro]
    )) as ResultSetHeader[];
    return result;
  }

  async upInsertSynced(responseCode: any, idRegistro: number): Promise<ResultSetHeader> {
    const sqlInsert = `INSERT INTO ${this.mobileDatabase}.veiculos_enviados (id_mobile, codigo_sistema) VALUES (?, ?)
      ON DUPLICATE KEY UPDATE id_mobile = VALUES(id_mobile), codigo_sistema = VALUES(codigo_sistema)`;
    const [result] = (await this.connection.query(sqlInsert, [responseCode, idRegistro])) as ResultSetHeader[];
    return result;
  }

  async findErpUpdatedAt(updatedAt: string): Promise<CadVeic[]> {
    const sql = `SELECT
      v.*,
      DATE_FORMAT(v.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
      DATE_FORMAT(v.ULT_ATENDIMENTO, '%Y-%m-%d') AS ULT_ATENDIMENTO,
      DATE_FORMAT(v.ULT_REVISAO, '%Y-%m-%d') AS ULT_REVISAO,
      DATE_FORMAT(v.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD
    FROM ${this.publicDatabase}.cad_veic v
    WHERE v.DATA_RECAD > ?;`;
    const [result] = await this.connection.query(sql, [updatedAt]);
    return result as CadVeic[];
  }

  async bulkUpInsertSynced(data: { mobileCode: number; erpCode: number }[]): Promise<ResultSetHeader[] | void> {
    if (data.length === 0) return;
    const params: string[] = [];
    const values: number[] = [];

    for (const i of data) {
      params.push(" ( ? , ? ) ");
      values.push(i.mobileCode, i.erpCode);
    }
    const sqlInsert = `INSERT INTO ${this.mobileDatabase}.veiculos_enviados (id_mobile, codigo_sistema) VALUES
      ${params.join(", ")}
      ON DUPLICATE KEY UPDATE
        id_mobile = VALUES(id_mobile),
        codigo_sistema = VALUES(codigo_sistema)`;

    const [result] = await this.connection.query(sqlInsert, values);
    return result as ResultSetHeader[];
  }
}
