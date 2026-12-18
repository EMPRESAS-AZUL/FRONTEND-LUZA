import {
  BookOpen,
  Bot,
  Building2,
  CalendarCheck,
  Coins,
  Contact,
  Gauge,
  Handshake,
  History,
  KanbanSquare,
  KeyRound,
  LayoutDashboard,
  LibraryBig,
  LifeBuoy,
  MessageCircle,
  MessageSquarePlus,
  MessagesSquare,
  Plug,
  RadioTower,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { AccessSubject } from "@/core/permissions/access";
import { can } from "@/core/permissions/access";
import type { PermissionKey } from "@/core/permissions/catalog";

/**
 * Registro único de navegação. Usado pelo rail, painel, navegação móvel,
 * paleta de comandos e pelas páginas de módulos planejados.
 *
 * `status: "planned"` indica um módulo ainda não implementado: ele aparece na
 * navegação com o selo da fase prevista e sua página explica o escopo, sem
 * exibir dados ou comportamentos simulados.
 *
 * As permissões aqui servem apenas para ocultar itens na interface — a
 * autorização efetiva ocorre sempre no servidor.
 */

export type NavStatus = "available" | "planned";

export type NavItem = {
  href: string;
  label: string;
  /** Ícone do item na barra lateral. */
  icon: LucideIcon;
  permission?: PermissionKey;
  status: NavStatus;
  /** Fase do roadmap em que o item será entregue (apenas para itens planejados). */
  phase?: number;
  keywords?: string[];
  /** Escopo previsto (exibido na página de módulo planejado). */
  scope?: string[];
};

export type NavGroup = { label?: string; items: NavItem[] };

export type NavModule = {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Prefixos de URL que ativam o módulo. */
  match: string[];
  groups: NavGroup[];
};

/**
 * Barra lateral: os clientes veem somente Início, CRM, Central, Agentes, Suporte, IA e WhatsApp.
 * "Administração" reúne as áreas internas da equipe Azul e só aparece para quem tem
 * permissões internas (usuários de empresas clientes nunca as recebem).
 */
export const NAV_MODULES: NavModule[] = [
  {
    id: "inicio",
    label: "Início",
    icon: LayoutDashboard,
    match: ["/"],
    groups: [
      {
        items: [
          { href: "/", label: "Visão geral", icon: Gauge, permission: "dashboard:read", status: "available", keywords: ["dashboard", "painel", "indicadores"] },
        ],
      },
    ],
  },
  {
    id: "crm",
    label: "CRM",
    icon: Handshake,
    match: ["/crm"],
    groups: [
      {
        items: [
          { href: "/crm/pipeline", label: "Pipeline", icon: KanbanSquare, permission: "deals:read", status: "available", keywords: ["kanban", "funil", "etapas"] },
          { href: "/crm/leads", label: "Leads", icon: Target, permission: "leads:read", status: "available", keywords: ["prospects", "contatos"] },
          { href: "/crm/clientes", label: "Clientes", icon: Contact, permission: "clients:read", status: "available", keywords: ["empresas", "pf", "pj", "contas"] },
          { href: "/crm/oportunidades", label: "Oportunidades", icon: Users, permission: "deals:read", status: "available", keywords: ["negócios", "deals"] },
          { href: "/crm/atividades", label: "Atividades", icon: CalendarCheck, permission: "activities:read", status: "available", keywords: ["tarefas", "ligações", "reuniões", "follow-up"] },
        ],
      },
    ],
  },
  {
    id: "central",
    label: "Central",
    icon: RadioTower,
    match: ["/central"],
    groups: [
      {
        items: [
          {
            href: "/central",
            label: "Central de agentes",
            icon: RadioTower,
            permission: "agent_center:read",
            status: "available",
            keywords: ["central", "agentes", "atividade", "monitorar", "acompanhar", "whatsapp"],
          },
          {
            href: "/central/conversas",
            label: "Conversas",
            icon: MessagesSquare,
            permission: "agent_center:read",
            status: "available",
            keywords: ["whatsapp", "conversas", "atendimento", "assumir", "inbox", "mensagens"],
          },
        ],
      },
    ],
  },
  {
    id: "agentes",
    label: "Agentes",
    icon: Bot,
    match: ["/agentes"],
    groups: [
      {
        items: [
          {
            href: "/agentes",
            label: "Minhas agentes",
            icon: Bot,
            permission: "org_agents:read",
            status: "available",
            keywords: ["ia", "agentes", "contratadas", "versões"],
          },
        ],
      },
    ],
  },
  {
    id: "suporte",
    label: "Suporte",
    icon: LifeBuoy,
    match: ["/suporte"],
    groups: [
      {
        items: [
          { href: "/suporte", label: "Chamados", icon: LifeBuoy, permission: "support:read", status: "available", keywords: ["tickets", "sla", "atendimento", "ajuda"] },
          { href: "/suporte/novo", label: "Abrir chamado", icon: MessageSquarePlus, permission: "support:create", status: "available", keywords: ["novo chamado", "ajuda"] },
        ],
      },
    ],
  },
  {
    id: "ia",
    label: "IA",
    icon: Sparkles,
    match: ["/ia"],
    groups: [
      {
        items: [
          { href: "/ia", label: "Chat das agentes", icon: MessagesSquare, permission: "ai_chat:use", status: "available", keywords: ["chat", "editar agente", "configurar"] },
          { href: "/ia/conhecimento", label: "Base de conhecimento", icon: BookOpen, permission: "knowledge:manage", status: "available", keywords: ["llm", "conhecimento", "faq", "empresa"] },
          { href: "/ia/creditos", label: "Créditos", icon: Coins, permission: "credits:read", status: "available", keywords: ["saldo", "comprar", "pacotes", "extrato"] },
        ],
      },
    ],
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    icon: MessageCircle,
    match: ["/whatsapp"],
    groups: [
      {
        items: [
          { href: "/whatsapp", label: "Canal", icon: MessageCircle, permission: "whatsapp:read", status: "available", keywords: ["whatsapp", "número", "conexão"] },
        ],
      },
    ],
  },
  {
    id: "admin",
    label: "Administração",
    icon: ShieldCheck,
    match: ["/admin", "/equipe", "/configuracoes"],
    groups: [
      {
        label: "Plataforma",
        items: [
          { href: "/admin/clientes", label: "Empresas clientes", icon: Building2, permission: "platform_orgs:manage", status: "available", keywords: ["clientes", "microempresas", "cadastro", "contratar"] },
          { href: "/admin/creditos", label: "Créditos e pacotes", icon: Wallet, permission: "platform_credits:manage", status: "available", keywords: ["pedidos", "pagamento", "pacotes", "cobrança"] },
          { href: "/admin/agentes", label: "Catálogo de agentes", icon: LibraryBig, permission: "agents:read", status: "available", keywords: ["cofre", "cerebro", "jaqueline", "luzia", "celeste", "tati", "karen", "thamires", "carla"] },
          { href: "/admin/agentes/integracoes", label: "Integrações", icon: Plug, permission: "agents:read", status: "available", keywords: ["api", "conexões", "métricas"] },
        ],
      },
      {
        label: "Equipe Azul",
        items: [
          { href: "/equipe/usuarios", label: "Usuários", icon: Users, permission: "users:read", status: "available", keywords: ["pessoas", "acessos", "colaboradores"] },
          { href: "/equipe/funcoes", label: "Funções e permissões", icon: KeyRound, permission: "roles:read", status: "available", keywords: ["rbac", "perfis", "papéis"] },
        ],
      },
      {
        label: "Configurações",
        items: [
          { href: "/configuracoes/empresa", label: "Empresa", icon: Building2, permission: "settings:read", status: "available", keywords: ["dados", "cnpj"] },
          { href: "/configuracoes/crm", label: "CRM", icon: SlidersHorizontal, permission: "crm_settings:manage", status: "available", keywords: ["origens", "segmentos", "etapas", "funil"] },
          { href: "/configuracoes/auditoria", label: "Auditoria", icon: History, permission: "audit:read", status: "available", keywords: ["logs", "histórico", "lgpd"] },
        ],
      },
    ],
  },
];

export function isNavItemVisible(item: NavItem, subject: AccessSubject): boolean {
  return item.permission ? can(subject, item.permission) : true;
}

/** Módulos e itens visíveis para o usuário (somente para exibição). */
export function visibleModules(subject: AccessSubject): NavModule[] {
  return NAV_MODULES.map((navModule) => ({
    ...navModule,
    groups: navModule.groups
      .map((group) => ({ ...group, items: group.items.filter((item) => isNavItemVisible(item, subject)) }))
      .filter((group) => group.items.length > 0),
  })).filter((navModule) => navModule.groups.length > 0);
}

export function moduleHref(navModule: NavModule): string {
  return navModule.groups[0]?.items[0]?.href ?? "/";
}

function matchLength(navModule: NavModule, pathname: string): number {
  let best = -1;
  for (const prefix of navModule.match) {
    const matches = prefix === "/" ? pathname === "/" : pathname === prefix || pathname.startsWith(`${prefix}/`);
    if (matches) best = Math.max(best, prefix.length);
  }
  return best;
}

export function findActiveModule(modules: NavModule[], pathname: string): NavModule | undefined {
  let active: NavModule | undefined;
  let bestLength = -1;
  for (const navModule of modules) {
    const length = matchLength(navModule, pathname);
    if (length > bestLength) {
      active = navModule;
      bestLength = length;
    }
  }
  return active;
}

export function isItemActive(item: NavItem, pathname: string): boolean {
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function findPlannedItem(pathname: string): { navModule: NavModule; item: NavItem } | undefined {
  for (const navModule of NAV_MODULES) {
    for (const group of navModule.groups) {
      const item = group.items.find((candidate) => candidate.status === "planned" && candidate.href === pathname);
      if (item) return { navModule, item };
    }
  }
  return undefined;
}
