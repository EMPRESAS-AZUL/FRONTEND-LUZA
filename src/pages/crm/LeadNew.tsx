import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { CURRENT_USER_ID, createLead, useCrm } from '../../api/store'
import { Field, PageHeader } from '../../components/ui'

const EMPTY = { name: '', companyName: '', email: '', phone: '', whatsapp: '', sourceId: '', segmentId: '', interest: '', ownerId: CURRENT_USER_ID, notes: '' }

export default function LeadNew() {
  const data = useCrm()
  const navigate = useNavigate()
  const [f, setF] = useState(EMPTY)
  const [error, setError] = useState('')
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }))
  const orNull = (v: string) => v.trim() || null

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (f.name.trim().length < 2) return setError('Informe o nome do lead.')
    if (!f.email.trim() && !f.phone.trim() && !f.whatsapp.trim()) return setError('Informe ao menos um contato: e-mail, telefone ou WhatsApp.')
    if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) return setError('E-mail inválido.')
    const lead = createLead({
      name: f.name.trim(),
      companyName: orNull(f.companyName),
      email: orNull(f.email),
      phone: orNull(f.phone),
      whatsapp: orNull(f.whatsapp),
      sourceId: orNull(f.sourceId),
      segmentId: orNull(f.segmentId),
      interest: orNull(f.interest),
      ownerId: orNull(f.ownerId),
      notes: orNull(f.notes),
    })
    navigate(`/crm/leads/${lead.id}`)
  }

  return (
    <>
      <PageHeader title="Novo lead" description="Cadastre quem entrou em contato. Os campos seguem o cadastro do backend." crumbs={[{ label: 'CRM', to: '/crm' }, { label: 'Leads', to: '/crm/leads' }, { label: 'Novo' }]} />
      <form onSubmit={submit} className="panel grid max-w-[880px] gap-5 p-5 md:p-7" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome *"><input id="lead-nome" className="input" value={f.name} onChange={set('name')} autoComplete="name" required /></Field>
          <Field label="Empresa"><input id="lead-empresa" className="input" value={f.companyName} onChange={set('companyName')} autoComplete="organization" /></Field>
          <Field label="E-mail"><input id="lead-email" className="input" type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
          <Field label="Telefone"><input id="lead-telefone" className="input" inputMode="tel" value={f.phone} onChange={set('phone')} placeholder="(11) 98765-4321" /></Field>
          <Field label="WhatsApp"><input id="lead-whatsapp" className="input" inputMode="tel" value={f.whatsapp} onChange={set('whatsapp')} placeholder="(11) 98765-4321" /></Field>
          <Field label="Responsável">
            <select id="lead-responsavel" className="input" value={f.ownerId} onChange={set('ownerId')}>
              <option value="">Sem responsável</option>
              {data.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </Field>
          <Field label="Origem">
            <select id="lead-origem" className="input" value={f.sourceId} onChange={set('sourceId')}>
              <option value="">Selecione</option>
              {data.sources.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </Field>
          <Field label="Segmento">
            <select id="lead-segmento" className="input" value={f.segmentId} onChange={set('segmentId')}>
              <option value="">Selecione</option>
              {data.segments.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Interesse"><input id="lead-interesse" className="input" value={f.interest} onChange={set('interest')} placeholder="Ex.: Atendimento e cobrança no WhatsApp" /></Field>
        <Field label="Observações"><textarea id="lead-obs" className="input min-h-[96px] resize-y" value={f.notes} onChange={set('notes')} /></Field>
        {error ? <p role="alert" className="text-[14px] text-[#ff8f85]">{error}</p> : null}
        <div className="flex flex-wrap gap-2.5">
          <button className="btn btn-gold">Cadastrar lead</button>
          <Link className="btn btn-ghost" to="/crm/leads">Cancelar</Link>
        </div>
      </form>
    </>
  )
}
