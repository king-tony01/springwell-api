// Database helper functions to avoid type issues
import pool from "./database";
import { ResultSetHeader } from "mysql2/promise";

export async function dbQuery<T>(
  query: string,
  params: any[] = []
): Promise<T[]> {
  const [rows] = (await pool.execute(query, params)) as [T[], any];
  return rows;
}

export async function dbInsert(
  query: string,
  params: any[] = []
): Promise<number> {
  const [result] = (await pool.execute(query, params)) as [
    ResultSetHeader,
    any
  ];
  return result.insertId;
}

export async function dbUpdate(
  query: string,
  params: any[] = []
): Promise<void> {
  await pool.execute(query, params);
}

export async function dbDelete(
  query: string,
  params: any[] = []
): Promise<void> {
  await pool.execute(query, params);
}

export default pool;
