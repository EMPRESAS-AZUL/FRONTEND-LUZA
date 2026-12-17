import type { Activity, Client, CrmData, Deal, Lead, Note, PipelineStage } from './types'

/**
 * Dados de exemplo para a prévia do frontend enquanto o backend não expõe uma API HTTP.
 * Origens, segmentos e etapas são os mesmos do seed do backend (prisma/seed/reference-data.ts);
 * pessoas, empresas e valores são fictícios.
 */

const DAY = 86_400_000
const at = (days: number, hour = 10) => {
  const d = new Date(Date.now() + days * DAY)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}
const dateOnly = (days: number) => {
  const d = new Date(Date.now() + days * DAY)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const SOURCES = ['Site', 'Indicação', 'WhatsApp', 'Instagram', 'LinkedIn', 'Google Ads', 'Evento', 'Prospecção ativa', 'Parceiro', 'Outros']
const SEGMENTS = ['Varejo', 'Serviços', 'Indústria', 'Saúde', 'Educação', 'Financeiro', 'Tecnologia', 'Imobiliário', 'Agronegócio', 'Jurídico', 'Setor público', 'Outros']
const src = (name: string) => `src-${SOURCES.indexOf(name)}`
const seg = (name: string) => `seg-${SEGMENTS.indexOf(name)}`

const STAGES: PipelineStage[] = [
  { id: 'st-1', name: 'Novo lead', position: 1, kind: 'OPEN', probability: 10, color: 'slate' },
  { id: 'st-2', name: 'Primeiro contato', position: 2, kind: 'OPEN', probability: 20, color: 'blue' },
  { id: 'st-3', name: 'Qualificação', position: 3, kind: 'OPEN', probability: 30, color: 'indigo' },
  { id: 'st-4', name: 'Reunião / diagnóstico', position: 4, kind: 'OPEN', probability: 40, color: 'violet' },
  { id: 'st-5', name: 'Proposta enviada', position: 5, kind: 'OPEN', probability: 60, color: 'amber' },
  { id: 'st-6', name: 'Negociação', position: 6, kind: 'OPEN', probability: 80, color: 'orange' },
  { id: 'st-7', name: 'Fechado / ganho', position: 7, kind: 'WON', probability: 100, color: 'green' },
  { id: 'st-8', name: 'Perdido', position: 8, kind: 'LOST', probability: 0, color: 'red' },
]

type LeadSeed = [name: string, company: string | null, phone: string, source: string, segment: string, interest: string, owner: string, status: Lead['status'], daysAgo: number]
const LEADS: LeadSeed[] = [
  ['Marcos Andrade', 'Padaria Bom Grão', '(11) 98123-4567', 'Instagram', 'Varejo', 'Atendimento e cobrança no WhatsApp', 'u-1', 'QUALIFIED', 0],
  ['Júlia Prado', 'Ótica Visão', '(21) 99654-1020', 'Site', 'Saúde', 'Agendamento de consultas', 'u-2', 'NEW', 0],
  ['Rogério Lima', 'Pet Mania', '(31) 98877-4410', 'WhatsApp', 'Varejo', 'Lembretes de banho e tosa', 'u-1', 'NEW', 1],
  ['Bianca Reis', 'Studio Forma', '(11) 97412-3388', 'Indicação', 'Serviços', 'Agente de vendas para planos', 'u-3', 'IN_CONTACT', 2],
  ['Jair Rocha', 'Auto Center JR', '(79) 99812-6655', 'Google Ads', 'Serviços', 'Orçamentos pelo WhatsApp', 'u-2', 'IN_CONTACT', 3],
  ['Dra. Paula Menezes', 'Clínica Sorrir', '(79) 99934-1200', 'Instagram', 'Saúde', 'Confirmação de consultas', 'u-1', 'CONVERTED', 12],
  ['Sérgio Alves', 'Mercado Bom Preço', '(71) 98541-7781', 'Evento', 'Varejo', 'Cobrança de fiado', 'u-3', 'CONVERTED', 15],
  ['Eduardo Nunes', 'Construtora Lar', '(11) 99101-2233', 'LinkedIn', 'Imobiliário', 'Pré-atendimento de compradores', 'u-4', 'CONVERTED', 20],
  ['Larissa Campos', null, '(85) 98222-0145', 'Site', 'Educação', 'Dúvidas sobre matrículas', 'u-2', 'QUALIFIED', 4],
  ['Henrique Barros', 'Barros Advocacia', '(61) 99876-1144', 'Parceiro', 'Jurídico', 'Triagem de novos casos', 'u-4', 'IN_CONTACT', 5],
  ['Camila Torres', 'Agro Torres', '(64) 99611-0099', 'Prospecção ativa', 'Agronegócio', 'Cotação de insumos', 'u-3', 'UNQUALIFIED', 9],
  ['Fábio Moreira', 'FM Contabilidade', '(41) 98450-3321', 'Indicação', 'Financeiro', 'Cobrança de honorários', 'u-1', 'DISCARDED', 18],
  ['Renata Lopes', 'Escola Crescer', '(19) 99701-6688', 'Instagram', 'Educação', 'Rematrícula e cobrança', 'u-2', 'NEW', 0],
  ['Tiago Mendes', 'TM Logística', '(47) 98302-1199', 'Google Ads', 'Serviços', 'Rastreio de entregas', 'u-4', 'QUALIFIED', 6],
]

type ClientSeed = [name: string, trade: string | null, type: Client['type'], email: string, phone: string, segment: string, source: string, owner: string, daysAgo: number, status?: Client['status']]
const CLIENTS: ClientSeed[] = [
  ['Clínica Sorrir Odontologia Ltda.', 'Clínica Sorrir', 'COMPANY', 'contato@clinicasorrir.com.br', '(79) 3211-4400', 'Saúde', 'Instagram', 'u-1', 10],
  ['Mercado Bom Preço Comércio Ltda.', 'Mercado Bom Preço', 'COMPANY', 'financeiro@bompreco.com.br', '(71) 3344-9087', 'Varejo', 'Evento', 'u-3', 13],
  ['Construtora Lar S.A.', 'Construtora Lar', 'COMPANY', 'comercial@construtoralar.com.br', '(11) 3022-7788', 'Imobiliário', 'LinkedIn', 'u-4', 18],
  ['Loja Prisma Moda Ltda.', 'Loja Prisma', 'COMPANY', 'financeiro@lojaprisma.com.br', '(11) 3555-0102', 'Varejo', 'Site', 'u-2', 40],
  ['Ana Beatriz Costa', null, 'INDIVIDUAL', 'anabeatriz.costa@email.com', '(79) 99120-3344', 'Serviços', 'Indicação', 'u-1', 55],
  ['Instituto Saber Educação', 'Instituto Saber', 'COMPANY', 'secretaria@institutosaber.edu.br', '(81) 3290-1100', 'Educação', 'Parceiro', 'u-3', 70, 'INACTIVE'],
]

// [título, etapa, cliente (c) ou lead (l) pelo índice, responsável, interesse, valor mensal, previsão em dias, dias na etapa]
type DealSeed = [title: string, stage: string, counterpart: { c?: number; l?: number }, owner: string, product: string, value: number, close: number | null, stageDays: number]
const DEALS: DealSeed[] = [
  ['Padaria Bom Grão: atendimento e cobrança', 'st-3', { l: 0 }, 'u-1', 'Lia + Nina', 1890, 20, 0],
  ['Ótica Visão: agendamentos', 'st-1', { l: 1 }, 'u-2', 'Lia', 1190, 35, 0],
  ['Pet Mania: lembretes', 'st-1', { l: 2 }, 'u-1', 'Lia', 990, 40, 1],
  ['Studio Forma: vendas de planos', 'st-2', { l: 3 }, 'u-3', 'Caio', 1490, 25, 2],
  ['Auto Center JR: orçamentos', 'st-2', { l: 4 }, 'u-2', 'Caio + Lia', 1890, 30, 3],
  ['TM Logística: rastreio', 'st-3', { l: 13 }, 'u-4', 'Theo', 2390, 28, 4],
  ['Barros Advocacia: triagem', 'st-4', { l: 9 }, 'u-4', 'Davi + Vera', 2890, 18, 2],
  ['Clínica Sorrir: confirmação de consultas', 'st-4', { c: 0 }, 'u-1', 'Lia', 1490, 10, 5],
  ['Mercado Bom Preço: cobrança', 'st-5', { c: 1 }, 'u-3', 'Nina', 1890, 7, 3],
  ['Larissa Campos: matrículas', 'st-5', { l: 8 }, 'u-2', 'Lia', 990, 12, 1],
  ['Construtora Lar: pré-atendimento', 'st-6', { c: 2 }, 'u-4', 'Caio + Carla', 4290, 5, 6],
  ['Loja Prisma: time completo', 'st-6', { c: 3 }, 'u-2', '5 agentes', 2890, 3, 2],
  ['Loja Prisma: implantação inicial', 'st-7', { c: 3 }, 'u-2', '3 agentes', 1890, -30, 30],
  ['Ana Beatriz Costa: agenda', 'st-7', { c: 4 }, 'u-1', 'Lia', 990, -45, 45],
  ['Instituto Saber: rematrícula', 'st-8', { c: 5 }, 'u-3', 'Nina + Lia', 2390, -20, 20],
  ['Escola Crescer: cobrança', 'st-1', { l: 12 }, 'u-2', 'Nina', 1490, 45, 0],
]

type ActivitySeed = [type: Activity['type'], subject: string, dueDays: number, hour: number, status: Activity['status'], owner: string, link: { l?: number; c?: number; d?: number }]
const ACTIVITIES: ActivitySeed[] = [
  ['MEETING', 'Demonstração com a Padaria Bom Grão', 1, 15, 'PENDING', 'u-1', { l: 0, d: 0 }],
  ['CALL', 'Ligar para a Júlia sobre agendamentos', 0, 16, 'PENDING', 'u-2', { l: 1, d: 1 }],
  ['FOLLOW_UP', 'Retomar proposta com o Mercado Bom Preço', 0, 11, 'PENDING', 'u-3', { c: 1, d: 8 }],
  ['EMAIL', 'Enviar contrato revisado à Construtora Lar', -1, 10, 'PENDING', 'u-4', { c: 2, d: 10 }],
  ['MEETING', 'Diagnóstico com a Barros Advocacia', 2, 9, 'PENDING', 'u-4', { l: 9, d: 6 }],
  ['TASK', 'Montar proposta para a Larissa Campos', 3, 14, 'PENDING', 'u-2', { l: 8, d: 9 }],
  ['CALLBACK', 'Retorno ao Jair sobre orçamento', -2, 17, 'PENDING', 'u-2', { l: 4, d: 4 }],
  ['CALL', 'Primeiro contato com o Studio Forma', -3, 10, 'DONE', 'u-3', { l: 3, d: 3 }],
  ['MEETING', 'Kick-off da Loja Prisma', -28, 14, 'DONE', 'u-2', { c: 3, d: 12 }],
  ['EMAIL', 'Boas-vindas à Clínica Sorrir', -9, 9, 'DONE', 'u-1', { c: 0 }],
  ['TASK', 'Atualizar cadastro do Instituto Saber', -15, 11, 'CANCELED', 'u-3', { c: 5 }],
  ['FOLLOW_UP', 'Negociar desconto com a Loja Prisma', 1, 10, 'PENDING', 'u-2', { c: 3, d: 11 }],
]

const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')

export function buildSample(): CrmData {
  const leads: Lead[] = LEADS.map(([name, company, phone, source, segment, interest, owner, status, daysAgo], i) => ({
    id: `ld-${i}`,
    number: 101 + i,
    name,
    companyName: company,
    email: `${slug(name.split(' ').at(-1)!)}@${company ? slug(company) : 'email'}.com.br`,
    phone,
    whatsapp: phone,
    sourceId: src(source),
    segmentId: seg(segment),
    interest,
    ownerId: owner,
    status,
    receivedAt: at(-daysAgo, 9 + (i % 8)),
    notes: null,
    discardReason: status === 'DISCARDED' ? 'Já contratou outra solução' : null,
    convertedAt: status === 'CONVERTED' ? at(-daysAgo + 2) : null,
    clientId: status === 'CONVERTED' ? `cl-${[5, 6, 7].indexOf(i)}` : null,
  }))

  const clients: Client[] = CLIENTS.map(([name, trade, type, email, phone, segment, source, owner, daysAgo, status], i) => ({
    id: `cl-${i}`,
    number: 41 + i,
    type,
    name,
    tradeName: trade,
    document: type === 'COMPANY' ? String(12_345_678_000_100 + i * 1_111_111) : '12345678909',
    email,
    phone,
    whatsapp: phone,
    segmentId: seg(segment),
    sourceId: src(source),
    ownerId: owner,
    status: status ?? 'ACTIVE',
    createdAt: at(-daysAgo),
  }))

  const deals: Deal[] = DEALS.map(([title, stageId, cp, owner, product, value, close, stageDays], i) => {
    const stage = STAGES.find((s) => s.id === stageId)!
    return {
      id: `dl-${i}`,
      number: 201 + i,
      title,
      stageId,
      clientId: cp.c !== undefined ? `cl-${cp.c}` : null,
      leadId: cp.l !== undefined ? `ld-${cp.l}` : null,
      ownerId: owner,
      productInterest: product,
      value,
      probability: stage.probability,
      expectedCloseDate: close === null ? null : dateOnly(close),
      status: stage.kind,
      position: i,
      stageEnteredAt: at(-stageDays),
      closedAt: stage.kind === 'OPEN' ? null : at(-stageDays),
      lostReason: stage.kind === 'LOST' ? 'Orçamento adiado para o próximo ano' : null,
    }
  })

  const activities: Activity[] = ACTIVITIES.map(([type, subject, due, hour, status, owner, link], i) => ({
    id: `ac-${i}`,
    type,
    subject,
    description: null,
    dueAt: at(due, hour),
    status,
    completedAt: status === 'DONE' ? at(due, hour + 1) : null,
    ownerId: owner,
    leadId: link.l !== undefined ? `ld-${link.l}` : null,
    clientId: link.c !== undefined ? `cl-${link.c}` : null,
    dealId: link.d !== undefined ? `dl-${link.d}` : null,
    createdAt: at(due - 3),
  }))

  const notes: Note[] = [
    { id: 'nt-0', body: 'Chegou pelo anúncio no Instagram. 12 funcionários; o WhatsApp não para e a cobrança fica sempre atrasada.', authorId: 'u-1', leadId: 'ld-0', clientId: null, dealId: null, createdAt: at(0, 9) },
    { id: 'nt-1', body: 'Quer começar ainda este mês. Pediu para ver a Nina cobrando na demonstração.', authorId: 'u-1', leadId: 'ld-0', clientId: null, dealId: 'dl-0', createdAt: at(0, 11) },
    { id: 'nt-2', body: 'Contrato assinado pelo diretor financeiro. Implantação marcada.', authorId: 'u-2', leadId: null, clientId: 'cl-3', dealId: 'dl-12', createdAt: at(-30, 15) },
  ]

  return {
    version: 1,
    users: [
      { id: 'u-1', name: 'Ana Souza' },
      { id: 'u-2', name: 'Bruno Carvalho' },
      { id: 'u-3', name: 'Carla Dias' },
      { id: 'u-4', name: 'Diego Martins' },
    ],
    sources: SOURCES.map((name, i) => ({ id: `src-${i}`, name })),
    segments: SEGMENTS.map((name, i) => ({ id: `seg-${i}`, name })),
    pipeline: { id: 'pl-1', name: 'Funil comercial', stages: STAGES },
    leads,
    clients,
    deals,
    activities,
    notes,
  }
}
