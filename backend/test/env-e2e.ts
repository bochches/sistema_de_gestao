// Carregado antes de cada arquivo de teste de integração (setupFiles do jest-e2e.json).
// Os testes APAGAM o banco, por isso usam variáveis próprias (TEST_DB_*) e
// recusam rodar em um banco cujo nome não termine com "_test".
process.env.DB_HOST = process.env.TEST_DB_HOST ?? 'localhost';
process.env.DB_PORT = process.env.TEST_DB_PORT ?? '5433';
process.env.DB_USER = process.env.TEST_DB_USER ?? 'postgres';
process.env.DB_PASS = process.env.TEST_DB_PASS ?? 'postgres';
process.env.DB_NAME = process.env.TEST_DB_NAME ?? 'sorver_test';
process.env.DB_SSL = 'false';
process.env.JWT_SECRET = 'segredo-so-para-testes';
process.env.JWT_EXPIRES_IN = '1h';

if (!process.env.DB_NAME.endsWith('_test')) {
  throw new Error(
    `Os testes de integração apagam o banco. Use um banco terminado em "_test" (recebido: ${process.env.DB_NAME}).`,
  );
}
