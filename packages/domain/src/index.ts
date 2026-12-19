// Regras de domínio (balanceamento de times, notas, Cartola, rodada, grupo) como funções puras,
// sem depender de Nest, React ou banco. Cada regra fica na sua pasta em src/.
export * from './core';
export * from './balance-teams';
export * from './round-score';
export * from './cartola';
export * from './round';
export * from './group';
export * from './ranking';
export * from './feed';
export * from './notifications';
export * from './season';
export * from './season-awards';
