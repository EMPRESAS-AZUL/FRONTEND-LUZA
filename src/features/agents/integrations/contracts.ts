/** Tipos dos pontos de integração das agentes (o status de cada um é calculado no backend). */

export type IntegrationStatus = "connected" | "not_configured" | "not_connected";

export type IntegrationPoint = {
  key: string;
  label: string;
  description: string;
  /** Sistema de origem dos dados. */
  provider: string;
  /** Contrato que um adaptador precisa implementar. */
  contract: "AgentRegistrySource" | "AgentRuntimeSource" | "AgentRulesSource";
  /** O que a LuzaIA faz com a integração (sempre leitura nesta fase). */
  access: "Somente leitura";
  /** O que falta para conectar. */
  requirements: string[];
};
