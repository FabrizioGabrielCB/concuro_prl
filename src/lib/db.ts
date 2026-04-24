import mysql from "mysql2/promise";

const TABLE_NAME = 'respuestas_cuestionario'

interface DataInsert {
  nif: string;
  nombreCompleto: string;
  pregunta1: string;
  pregunta2: string;
  pregunta3: string;
}

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});