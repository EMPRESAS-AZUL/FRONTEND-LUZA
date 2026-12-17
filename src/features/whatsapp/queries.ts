import "server-only";
import { apiGet } from "@/core/api/client";
import type { OrganizationAgentStatus, WhatsAppStatus } from "@/core/domain/enums";

export type WhatsAppChannelData = {
  channel: {
    id: string;
    phoneNumber: string | null;
    displayName: string | null;
    status: WhatsAppStatus;
    provider: string | null;
    requestedAt: string | null;
    connectedAt: string | null;
    notes: string | null;
    requestedBy: { name: string } | null;
  } | null;
  agents: { id: string; displayName: string; status: OrganizationAgentStatus; whatsappEnabled: boolean }[];
  /** Integração real com o provedor de WhatsApp ainda não conectada. */
  providerConnected: boolean;
};

export async function getWhatsAppChannel() {
  return apiGet<WhatsAppChannelData>("/whatsapp");
}
