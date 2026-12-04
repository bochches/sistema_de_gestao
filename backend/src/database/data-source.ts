import 'dotenv/config';
import { DataSource } from 'typeorm';

// Os caminhos usam __dirname para funcionar tanto com ts-node (src/*.ts)
// quanto com o código compilado (dist/**/*.js), usado no deploy.
export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
});
