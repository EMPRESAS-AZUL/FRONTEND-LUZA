import { HashRouter, Navigate, Route, Routes } from 'react-router'
import Shell from './components/Shell'
import Overview from './pages/crm/Overview'
import Pipeline from './pages/crm/Pipeline'
import Leads from './pages/crm/Leads'
import LeadNew from './pages/crm/LeadNew'
import LeadDetail from './pages/crm/LeadDetail'
import Clients from './pages/crm/Clients'
import Deals from './pages/crm/Deals'
import Activities from './pages/crm/Activities'

/** HashRouter: funciona em hospedagem estática e em subpasta, sem configurar o servidor. */
export default function App() {
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Navigate to="/crm" replace />} />
          <Route path="/crm" element={<Overview />} />
          <Route path="/crm/pipeline" element={<Pipeline />} />
          <Route path="/crm/leads" element={<Leads />} />
          <Route path="/crm/leads/novo" element={<LeadNew />} />
          <Route path="/crm/leads/:id" element={<LeadDetail />} />
          <Route path="/crm/clientes" element={<Clients />} />
          <Route path="/crm/oportunidades" element={<Deals />} />
          <Route path="/crm/atividades" element={<Activities />} />
          <Route path="*" element={<Navigate to="/crm" replace />} />
        </Routes>
      </Shell>
    </HashRouter>
  )
}
