import type { Pool, PoolConnection, RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { pool } from "../config/database.js";

export type Params = (string | number | boolean | null | Date)[];
type Executor = Pick<Pool | PoolConnection, "execute">;

export async function query<T>(sql: string, params: Params = [], connection: Executor = pool()) {
  const [rows] = await connection.execute<(T & RowDataPacket)[]>(sql, params);
  return rows as T[];
}

export async function execute(sql: string, params: Params = [], connection: Executor = pool()) {
  const [result] = await connection.execute<ResultSetHeader>(sql, params);
  return result;
}

export async function transaction<T>(work: (connection: PoolConnection) => Promise<T>) {
  const connection = await pool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally { connection.release(); }
}

