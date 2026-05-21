import { DataSource } from 'typeorm';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3307,
  username: 'root',
  password: 'obras2024',
  database: 'obras_platform',
  entities: [process.cwd() + '/src/modules/**/*.entity{.ts,.js}'],
  migrations: [process.cwd() + '/src/migrations/*{.ts,.js}'],
  synchronize: false,
});
