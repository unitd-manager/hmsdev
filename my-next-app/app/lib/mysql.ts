import mysql, { type Pool } from "mysql2/promise";

const databaseName = process.env.MYSQL_DATABASE ?? "northstar_care";
let databasePromise: Promise<Pool> | undefined;

function quoteDatabaseName(name: string) {
  if (!/^[A-Za-z0-9_]+$/.test(name)) {
    throw new Error("MYSQL_DATABASE must contain only letters, numbers, and underscores.");
  }
  return `\`${name}\``;
}

async function initializeDatabase(): Promise<Pool> {
  const host = process.env.MYSQL_HOST ?? "127.0.0.1";
  const port = Number(process.env.MYSQL_PORT ?? "3306");
  const user = process.env.MYSQL_USER ?? "root";
  const password = process.env.MYSQL_PASSWORD ?? "";
  const quotedName = quoteDatabaseName(databaseName);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("MYSQL_PORT must be a valid TCP port.");
  }

  const adminConnection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    connectTimeout: 5000,
  });

  try {
    await adminConnection.query(
      `CREATE DATABASE IF NOT EXISTS ${quotedName} CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`,
    );
  } finally {
    await adminConnection.end();
  }

  const pool = mysql.createPool({
    host,
    port,
    user,
    password,
    database: databaseName,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true,
    supportBigNumbers: true,
    bigNumberStrings: true,
  });

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS patient_visits (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        patient_name VARCHAR(150) NOT NULL,
        patient_id VARCHAR(64) NOT NULL,
        phone VARCHAR(40) NULL,
        clinician VARCHAR(150) NOT NULL,
        visit_date DATE NOT NULL,
        visit_time TIME NOT NULL,
        visit_type VARCHAR(60) NOT NULL,
        status VARCHAR(20) NOT NULL,
        reason TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_patient_visits_patient_id (patient_id),
        KEY idx_patient_visits_visit_date (visit_date)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
    `);
  } catch (error) {
    await pool.end();
    throw error;
  }

  return pool;
}

export function getDatabase(): Promise<Pool> {
  if (!databasePromise) {
    databasePromise = initializeDatabase().catch((error: unknown) => {
      databasePromise = undefined;
      throw error;
    });
  }
  return databasePromise;
}
