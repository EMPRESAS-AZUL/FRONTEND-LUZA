import { useState, type FormEvent } from 'react'
import { Check, MessageSquareText } from 'lucide-react'
import { ACTIVITY_STATUS, ACTIVITY_TYPE } from '../api/labels'
import { CURRENT_USER_ID, addNote, createActivity, setActivityDone, useCrm, userName } from '../api/store'
import type { ActivityType } from '../api/types'
import { Avatar, Badge, Field } from './ui'
import { formatDate, formatTime, relativeDay } from '../lib/format'

type Link = { leadId?: string | null; clientId?: string | null; dealId?: string | null }

const matches = (item: Link, link: Link) =>
  (!!link.leadId && item.leadId === link.leadId) || (!!link.clientId && item.clientId === link.clientId) || (!!link.dealId && item.dealId === link.dealId)

/** Atividades e anotações de um registro (lead, cliente ou oportunidade), como no backend. */
export default function RecordPanels({ link }: { link: Link }) {
  const data = useCrm()
  const activities = data.activities.filter((a) => matches(a, link)).sort((a, b) => (a.status === b.status ? (a.dueAt ?? '').localeCompare(b.dueAt ?? '') : a.status === 'PENDING' ? -1 : 1))
  const notes = data.notes.filter((n) => matches(n, link))

  const [type, setType] = useState<ActivityType>('CALL')
  const [subject, setSubject] = useState('')
  const [due, setDue] = useState('')
  const [note, setNote] = useState('')

  const submitActivity = (e: FormEvent) => {
    e.preventDefault()
    if (!subject.trim()) return
    createActivity({ type, subject: subject.trim(), dueAt: due ? new Date(due).toISOString() : null, ownerId: CURRENT_USER_ID, ...link })
    setSubject('')
    setDue('')
  }
  const submitNote = (e: FormEvent) => {
    e.preventDefault()
    if (!note.trim()) return
    addNote(note.trim(), { leadId: link.leadId ?? null, clientId: link.clientId ?? null, dealId: link.dealId ?? null })
    setNote('')
  }

  return (
    <div className="grid gap-3">
      <section className="panel p-5" aria-labelledby="atv">
        <h2 id="atv" className="text-[17px] font-bold tracking-[-0.02em]">Atividades</h2>
        <form onSubmit={submitActivity} className="mt-4 grid gap-3 sm:grid-cols-[150px_minmax(0,1fr)]">
          <Field label="Tipo">
            <select id="atv-tipo" className="input" value={type} onChange={(e) => setType(e.target.value as ActivityType)}>
              {Object.entries(ACTIVITY_TYPE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </Field>
          <Field label="Assunto">
            <input id="atv-assunto" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Ex.: Ligar para confirmar a reunião" />
          </Field>
          <Field label="Quando">
            <input id="atv-quando" className="input" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
          </Field>
          <div className="flex items-end">
            <button className="btn btn-gold w-full sm:w-auto" disabled={!subject.trim()}>Agendar atividade</button>
          </div>
        </form>
        <ul className="mt-5 grid">
          {activities.length === 0 ? <li className="py-6 text-center text-[13.5px] text-faint">Nenhuma atividade ainda.</li> : null}
          {activities.map((a) => {
            const done = a.status === 'DONE'
            return (
              <li key={a.id} className="flex items-start gap-3 border-t border-line-soft py-3">
                <button
                  onClick={() => setActivityDone(a.id, !done)}
                  disabled={a.status === 'CANCELED'}
                  aria-label={done ? `Reabrir ${a.subject}` : `Concluir ${a.subject}`}
                  aria-pressed={done}
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors ${done ? 'border-gold bg-gold text-night' : 'border-white/25 hover:border-gold'}`}
                >
                  {done ? <Check size={14} strokeWidth={3} /> : null}
                </button>
                <span className="min-w-0 flex-1">
                  <span className={`block text-[14.5px] font-medium ${done ? 'text-faint line-through' : ''}`}>{a.subject}</span>
                  <span className="block text-[12.5px] text-faint">
                    {ACTIVITY_TYPE[a.type].label}
                    {a.dueAt ? ` · ${relativeDay(a.dueAt)}, ${formatTime(a.dueAt)}` : ''} · {userName(data, a.ownerId)}
                  </span>
                </span>
                {a.status !== 'PENDING' ? <Badge tone={ACTIVITY_STATUS[a.status].tone}>{ACTIVITY_STATUS[a.status].label}</Badge> : null}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="panel p-5" aria-labelledby="notas">
        <h2 id="notas" className="text-[17px] font-bold tracking-[-0.02em]">Anotações</h2>
        <form onSubmit={submitNote} className="mt-4 grid gap-3">
          <label className="field">
            <span className="sr-only">Nova anotação</span>
            <textarea id="nota" className="input min-h-[88px] resize-y" value={note} onChange={(e) => setNote(e.target.value)} placeholder="O que ficou combinado?" />
          </label>
          <div><button className="btn btn-ghost" disabled={!note.trim()}>Salvar anotação</button></div>
        </form>
        <ul className="mt-5 grid gap-3">
          {notes.length === 0 ? (
            <li className="flex items-center justify-center gap-2 py-6 text-[13.5px] text-faint"><MessageSquareText size={16} /> Nenhuma anotação ainda.</li>
          ) : null}
          {notes.map((n) => {
            const author = userName(data, n.authorId)
            return (
              <li key={n.id} className="k-card p-4">
                <p className="flex items-center gap-2 text-[12.5px] text-faint">
                  <Avatar name={author} size={22} /> <b className="font-bold text-mute">{author}</b> · {formatDate(n.createdAt)}, {formatTime(n.createdAt)}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-[14.5px]">{n.body}</p>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
