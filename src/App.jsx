import { useState, useEffect, useCallback } from "react";

// ── Storage helpers ──────────────────────────────────────────────────────────
const STORAGE_KEY = "casos";
const CONTACT_KEY = "contactos";

const EMPTY_CASO = {
  id: "", nome: "", turma: "", dataNasc: "", sexo: "", nacionalidade: "",
  concelho: "", ase: "", anoLetivo: "", tipologia: "",
  nomeEE: "", contactoEE: "",
  dataEntrada: "", motivo: "", estado: "Em Triagem", prioridade: "Média",
  tecnico: "", ultimoContacto: "", proximaAcao: "", dataProximaAcao: "",
  entidades: "", observacoes: "", dataEncerramento: "", documentos: ""
};

const EMPTY_CONTACT = {
  idCaso: "", nomeAluno: "", data: "", tipo: "Reunião presencial",
  intervenientes: "", sumario: "", proximoPasso: "", tecnico: ""
};

const ESTADOS = ["Em Triagem", "Em Acompanhamento", "Referenciado", "Suspenso", "Encerrado"];
const PRIORIDADES = ["Alta", "Média", "Baixa"];
const SEXOS = ["Feminino", "Masculino"];
const ASE_ESCALOES = ["Escalão A", "Escalão B", "Escalão C", "Não beneficia"];
const ANOS_LETIVOS = ["2023-2024", "2024-2025", "2025-2026", "2026-2027"];
const TIPOLOGIAS = ["Abandono escolar", "Absentismo escolar", "Comportamentos de risco/desviante", "Negligência", "Maus tratos", "Dificuldades económicas", "Desestruturação familiar", "Apoios sociais", "Outros"];
const TIPOS_CONTACTO = ["Reunião presencial", "Contacto telefónico", "Email", "Visita domiciliária", "Articulação externa", "Outro"];

const DEMO_CASOS = [
  { id:"C001", nome:"Ana Silva", turma:"10.º A", dataNasc:"2008-03-12", sexo:"Feminino", nacionalidade:"Portuguesa", concelho:"Lisboa", ase:"Escalão A", anoLetivo:"2024-2025", tipologia:"Absentismo escolar", nomeEE:"Maria Silva", contactoEE:"912 345 678", dataEntrada:"2024-09-15", motivo:"Absentismo escolar recorrente", estado:"Em Acompanhamento", prioridade:"Alta", tecnico:"Assistente Social", ultimoContacto:"2025-03-20", proximaAcao:"Reunião com EE", dataProximaAcao:"2025-04-02", entidades:"CPCJ", observacoes:"Família monoparental com dificuldades económicas", dataEncerramento:"", documentos:"" },
  { id:"C002", nome:"João Santos", turma:"11.º B", dataNasc:"2007-07-25", sexo:"Masculino", nacionalidade:"Portuguesa", concelho:"Lisboa", ase:"Não beneficia", anoLetivo:"2024-2025", tipologia:"Comportamentos de risco/desviante", nomeEE:"Pedro Santos", contactoEE:"934 567 890", dataEntrada:"2024-10-01", motivo:"Comportamento disruptivo", estado:"Em Acompanhamento", prioridade:"Média", tecnico:"Assistente Social", ultimoContacto:"2025-03-18", proximaAcao:"Contacto telefónico EE", dataProximaAcao:"2025-03-28", entidades:"GAAF", observacoes:"Acompanhamento psicológico em curso", dataEncerramento:"", documentos:"" },
  { id:"C003", nome:"Beatriz Costa", turma:"9.º C", dataNasc:"2008-11-08", sexo:"Feminino", nacionalidade:"Portuguesa", concelho:"Amadora", ase:"Escalão B", anoLetivo:"2024-2025", tipologia:"Negligência", nomeEE:"Carla Costa", contactoEE:"961 234 567", dataEntrada:"2024-11-10", motivo:"Suspeita de negligência familiar", estado:"Referenciado", prioridade:"Alta", tecnico:"Assistente Social", ultimoContacto:"2025-03-15", proximaAcao:"Aguardar resposta CPCJ", dataProximaAcao:"2025-04-05", entidades:"CPCJ, Seg. Social", observacoes:"Processo aberto na CPCJ a 12/01/2025", dataEncerramento:"", documentos:"Sinalização CPCJ (12/01/2025)" },
  { id:"C004", nome:"Miguel Ferreira", turma:"12.º A", dataNasc:"2006-04-30", sexo:"Masculino", nacionalidade:"Brasileira", concelho:"Lisboa", ase:"Escalão A", anoLetivo:"2024-2025", tipologia:"Dificuldades económicas", nomeEE:"Ana Ferreira", contactoEE:"916 789 012", dataEntrada:"2025-01-20", motivo:"Dificuldades económicas / apoio ASE", estado:"Em Triagem", prioridade:"Baixa", tecnico:"Assistente Social", ultimoContacto:"2025-03-22", proximaAcao:"Verificar documentos ASE", dataProximaAcao:"2025-03-31", entidades:"", observacoes:"Pedido de escalão A — aguarda documentação", dataEncerramento:"", documentos:"" },
  { id:"C005", nome:"Sofia Rodrigues", turma:"10.º D", dataNasc:"2008-06-14", sexo:"Feminino", nacionalidade:"Portuguesa", concelho:"Oeiras", ase:"Não beneficia", anoLetivo:"2024-2025", tipologia:"Outros", nomeEE:"Rui Rodrigues", contactoEE:"925 678 901", dataEntrada:"2025-02-05", motivo:"Isolamento social / bullying", estado:"Em Acompanhamento", prioridade:"Média", tecnico:"Assistente Social", ultimoContacto:"2025-03-19", proximaAcao:"Sessão de mediação", dataProximaAcao:"2025-04-03", entidades:"SPO", observacoes:"A trabalhar com SPO e diretora de turma", dataEncerramento:"", documentos:"" },
];

const DEMO_CONTACTOS = [
  { id:"ct1", idCaso:"C001", nomeAluno:"Ana Silva", data:"2024-09-15", tipo:"Reunião presencial", intervenientes:"EE, Diretora de Turma", sumario:"Primeira reunião. Identificadas dificuldades económicas e ausências.", proximoPasso:"Contactar CPCJ", tecnico:"AS" },
  { id:"ct2", idCaso:"C002", nomeAluno:"João Santos", data:"2024-10-05", tipo:"Reunião presencial", intervenientes:"Aluno, DT", sumario:"Sessão de mediação de conflitos. Aluno mostra abertura para mudança.", proximoPasso:"Encaminhar para GAAF", tecnico:"AS" },
  { id:"ct3", idCaso:"C003", nomeAluno:"Beatriz Costa", data:"2024-11-20", tipo:"Articulação externa", intervenientes:"CPCJ", sumario:"Sinalização enviada. CPCJ abre processo.", proximoPasso:"Aguardar visita domiciliária", tecnico:"AS" },
];

// ── Styles ────────────────────────────────────────────────────────────────────
const prio = { Alta: { bg:"#fee2e2", text:"#991b1b", dot:"#ef4444" }, Média: { bg:"#fef9c3", text:"#854d0e", dot:"#eab308" }, Baixa: { bg:"#dcfce7", text:"#166534", dot:"#22c55e" } };
const estadoCfg = {
  "Em Triagem":        { bg:"#ede9fe", text:"#5b21b6" },
  "Em Acompanhamento": { bg:"#dbeafe", text:"#1e40af" },
  "Referenciado":      { bg:"#ffedd5", text:"#9a3412" },
  "Suspenso":          { bg:"#f3f4f6", text:"#374151" },
  "Encerrado":         { bg:"#f0fdf4", text:"#166534" },
};

// ── CSV Export ────────────────────────────────────────────────────────────────
function exportCSV(casos, contactos) {
  const header = "ID;Nome;Turma;Data Nasc.;Sexo;Nacionalidade;Concelho;ASE;Ano Letivo;Tipologia;EE;Contacto EE;Data Entrada;Motivo;Estado;Prioridade;Técnico;Último Contacto;Próxima Ação;Data Próx. Ação;Entidades;Observações;Documentos;Data Encerramento";
  const rows = casos.map(c =>
    [c.id, c.nome, c.turma, c.dataNasc, c.sexo || "", c.nacionalidade || "", c.concelho || "", c.ase || "", c.anoLetivo || "", c.tipologia || "", c.nomeEE, c.contactoEE, c.dataEntrada, c.motivo, c.estado, c.prioridade, c.tecnico, c.ultimoContacto, c.proximaAcao, c.dataProximaAcao, c.entidades, c.observacoes, c.documentos || "", c.dataEncerramento]
      .map(v => `"${(v || "").replace(/"/g, '""')}"`)
      .join(";")
  );
  const blob = new Blob(["\uFEFF" + header + "\n" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `casos_sociais_${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportContactosCSV(contactos) {
  const header = "ID Caso;Nome Aluno;Data;Tipo;Intervenientes;Sumário;Próximo Passo;Técnico";
  const rows = contactos.map(c =>
    [c.idCaso, c.nomeAluno, c.data, c.tipo, c.intervenientes, c.sumario, c.proximoPasso, c.tecnico]
      .map(v => `"${(v || "").replace(/"/g, '""')}"`)
      .join(";")
  );
  const blob = new Blob(["\uFEFF" + header + "\n" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `contactos_${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Print Case Summary ───────────────────────────────────────────────────────
function printCaso(caso, contactos) {
  const cts = contactos.filter(c => c.idCaso === caso.id);
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Caso ${caso.id}</title>
<style>body{font-family:Arial,sans-serif;max-width:700px;margin:40px auto;color:#1e293b;font-size:13px}
h1{font-size:20px;border-bottom:2px solid #1e3a5f;padding-bottom:8px;color:#1e3a5f}
h2{font-size:15px;margin-top:24px;color:#1e3a5f}
table{width:100%;border-collapse:collapse;margin-top:8px}
td{padding:6px 10px;border:1px solid #e2e8f0;vertical-align:top}
td:first-child{font-weight:bold;width:180px;background:#f8fafc}
.contact{background:#f8fafc;border-radius:6px;padding:10px 14px;margin-bottom:8px}
.footer{margin-top:30px;text-align:center;font-size:11px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:12px}
@media print{body{margin:20px}}</style></head><body>
<h1>Escola Secundária Marquês de Pombal — Gestão de Casos Sociais</h1>
<h2>Dados do Caso ${caso.id}</h2>
<table>
<tr><td>Nome do Aluno</td><td>${caso.nome}</td></tr>
<tr><td>Sexo</td><td>${caso.sexo || "—"}</td></tr>
<tr><td>Ano / Turma</td><td>${caso.turma}</td></tr>
<tr><td>Data de Nascimento</td><td>${caso.dataNasc}</td></tr>
<tr><td>Nacionalidade</td><td>${caso.nacionalidade || "—"}</td></tr>
<tr><td>Concelho</td><td>${caso.concelho || "—"}</td></tr>
<tr><td>ASE</td><td>${caso.ase || "—"}</td></tr>
<tr><td>Ano Letivo Sinalização</td><td>${caso.anoLetivo || "—"}</td></tr>
<tr><td>Tipologia</td><td>${caso.tipologia || "—"}</td></tr>
<tr><td>Encarregado de Educação</td><td>${caso.nomeEE} — ${caso.contactoEE}</td></tr>
<tr><td>Data de Entrada</td><td>${caso.dataEntrada}</td></tr>
<tr><td>Motivo</td><td>${caso.motivo}</td></tr>
<tr><td>Estado</td><td>${caso.estado}</td></tr>
<tr><td>Prioridade</td><td>${caso.prioridade}</td></tr>
<tr><td>Técnico</td><td>${caso.tecnico}</td></tr>
<tr><td>Entidades Externas</td><td>${caso.entidades || "—"}</td></tr>
<tr><td>Próxima Ação</td><td>${caso.proximaAcao || "—"} ${caso.dataProximaAcao ? "(" + caso.dataProximaAcao + ")" : ""}</td></tr>
<tr><td>Documentos</td><td>${caso.documentos || "—"}</td></tr>
<tr><td>Observações</td><td>${caso.observacoes || "—"}</td></tr>
${caso.dataEncerramento ? `<tr><td>Data Encerramento</td><td>${caso.dataEncerramento}</td></tr>` : ""}
</table>
<h2>Histórico de Contactos (${cts.length})</h2>
${cts.length === 0 ? "<p>Sem contactos registados.</p>" : cts.map(ct => `<div class="contact"><strong>${ct.data} — ${ct.tipo}</strong><br/>Intervenientes: ${ct.intervenientes}<br/>${ct.sumario}${ct.proximoPasso ? "<br/>Próximo passo: " + ct.proximoPasso : ""}</div>`).join("")}
<div class="footer">Documento gerado a ${new Date().toLocaleDateString("pt-PT")} — Confidencial</div>
</body></html>`;
  const w = window.open("", "_blank");
  w.document.write(html);
  w.document.close();
  w.print();
}

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [casos, setCasos] = useState([]);
  const [contactos, setContactos] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // modals
  const [casoModal, setCasoModal] = useState(null);      // null | "new" | caso obj
  const [contactModal, setContactModal] = useState(null);
  const [detailCaso, setDetailCaso] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [filterEstado, setFilterEstado] = useState("Todos");
  const [filterPrio, setFilterPrio] = useState("Todos");
  const [search, setSearch] = useState("");
  const [searchContactos, setSearchContactos] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  // Load from storage
  useEffect(() => {
    try {
      const c = localStorage.getItem(STORAGE_KEY);
      const ct = localStorage.getItem(CONTACT_KEY);
      setCasos(c ? JSON.parse(c) : DEMO_CASOS);
      setContactos(ct ? JSON.parse(ct) : DEMO_CONTACTOS);
    } catch {
      setCasos(DEMO_CASOS);
      setContactos(DEMO_CONTACTOS);
    }
    setLoaded(true);
  }, []);

  // Show alert on load if there are overdue actions
  useEffect(() => {
    if (loaded) {
      const today = new Date().toISOString().split("T")[0];
      const urgentes = casos.filter(c => c.dataProximaAcao && c.dataProximaAcao <= today && c.estado !== "Encerrado");
      if (urgentes.length > 0) setShowAlert(true);
    }
  }, [loaded, casos]);

  const saveCasos = useCallback((data) => {
    setCasos(data);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
  }, []);

  const saveContactos = useCallback((data) => {
    setContactos(data);
    try { localStorage.setItem(CONTACT_KEY, JSON.stringify(data)); } catch {}
  }, []);

  function nextId() {
    const nums = casos.map(c => parseInt(c.id.replace(/\D/g, ""))).filter(Boolean);
    return "C" + String(Math.max(0, ...nums) + 1).padStart(3, "0");
  }

  function saveCaso(form) {
    if (casoModal === "new") {
      saveCasos([...casos, { ...form, id: nextId() }]);
    } else {
      saveCasos(casos.map(c => c.id === form.id ? form : c));
    }
    setCasoModal(null);
  }

  function deleteCaso(id) {
    saveCasos(casos.filter(c => c.id !== id));
    saveContactos(contactos.filter(c => c.idCaso !== id));
    setDetailCaso(null);
    setConfirmDelete(null);
  }

  function saveContact(form) {
    if (!form.id) {
      saveContactos([...contactos, { ...form, id: "ct" + Date.now() }]);
    } else {
      saveContactos(contactos.map(c => c.id === form.id ? form : c));
    }
    // Auto-update ultimoContacto on the case
    if (form.idCaso && form.data) {
      const caso = casos.find(c => c.id === form.idCaso);
      if (caso && (!caso.ultimoContacto || form.data >= caso.ultimoContacto)) {
        saveCasos(casos.map(c => c.id === form.idCaso ? { ...c, ultimoContacto: form.data } : c));
      }
    }
    setContactModal(null);
  }

  const filtered = casos.filter(c => {
    if (filterEstado !== "Todos" && c.estado !== filterEstado) return false;
    if (filterPrio !== "Todos" && c.prioridade !== filterPrio) return false;
    if (search && !c.nome.toLowerCase().includes(search.toLowerCase()) && !c.id.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const filteredContactos = contactos.filter(ct => {
    if (!searchContactos) return true;
    const q = searchContactos.toLowerCase();
    return ct.nomeAluno.toLowerCase().includes(q) || ct.idCaso.toLowerCase().includes(q) || ct.sumario.toLowerCase().includes(q) || ct.tipo.toLowerCase().includes(q);
  });

  const today = new Date().toISOString().split("T")[0];
  const urgentes = casos.filter(c => c.dataProximaAcao && c.dataProximaAcao <= today && c.estado !== "Encerrado");

  if (!loaded) return <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",fontFamily:"'DM Sans',sans-serif",color:"#64748b"}}>A carregar...</div>;

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif", background:"#f8fafc", minHeight:"100vh", color:"#1e293b" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Serif+Display&display=swap" rel="stylesheet" />

      {/* Alert banner for overdue actions */}
      {showAlert && urgentes.length > 0 && (
        <div style={{ background:"#fef2f2", borderBottom:"2px solid #fca5a5", padding:"12px 24px", display:"flex", justifyContent:"center", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:14, color:"#991b1b", fontWeight:600 }}>
            Tens {urgentes.length} {urgentes.length === 1 ? "ação em atraso" : "ações em atraso"} que {urgentes.length === 1 ? "requer" : "requerem"} atenção
          </span>
          <button onClick={() => { setTab("dashboard"); setShowAlert(false); }} style={{ background:"#991b1b", color:"white", border:"none", padding:"5px 14px", borderRadius:8, cursor:"pointer", fontSize:12, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>Ver</button>
          <button onClick={() => setShowAlert(false)} style={{ background:"transparent", border:"none", cursor:"pointer", fontSize:16, color:"#991b1b", padding:"2px 6px" }}>✕</button>
        </div>
      )}

      {/* Header */}
      <div style={{ background:"#1e3a5f", color:"white", padding:"0 24px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ paddingTop:20, paddingBottom:12 }}>
            <div style={{ fontSize:11, letterSpacing:2, opacity:.6, textTransform:"uppercase", marginBottom:4 }}>Escola Secundária Marquês de Pombal</div>
            <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:22, fontWeight:400 }}>Gestão de Casos Sociais</div>
          </div>
          {/* Nav */}
          <div style={{ display:"flex", gap:4 }}>
            {[["dashboard","Dashboard"],["casos","Casos"],["contactos","Contactos"]].map(([key,label]) => (
              <button key={key} onClick={() => setTab(key)} style={{
                background: tab===key ? "white" : "transparent",
                color: tab===key ? "#1e3a5f" : "rgba(255,255,255,0.75)",
                border:"none", cursor:"pointer", padding:"10px 18px",
                borderRadius:"8px 8px 0 0", fontSize:13, fontWeight:600,
                fontFamily:"'DM Sans',sans-serif", transition:"all .15s"
              }}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth:1100, margin:"0 auto", padding:"24px 24px 80px" }}>

        {/* ── DASHBOARD ── */}
        {tab === "dashboard" && (
          <div>
            {/* KPI cards */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))", gap:14, marginBottom:28 }}>
              {[
                { label:"Total de Casos", val: casos.length, color:"#1e3a5f", bg:"#e8f0fb" },
                { label:"Em Acompanhamento", val: casos.filter(c=>c.estado==="Em Acompanhamento").length, color:"#1e40af", bg:"#dbeafe" },
                { label:"Em Triagem", val: casos.filter(c=>c.estado==="Em Triagem").length, color:"#7c3aed", bg:"#ede9fe" },
                { label:"Alta Prioridade", val: casos.filter(c=>c.prioridade==="Alta"&&c.estado!=="Encerrado").length, color:"#b91c1c", bg:"#fee2e2" },
                { label:"Encerrados", val: casos.filter(c=>c.estado==="Encerrado").length, color:"#166534", bg:"#dcfce7" },
              ].map(k => (
                <div key={k.label} style={{ background:"white", borderRadius:14, padding:"18px 20px", boxShadow:"0 1px 4px rgba(0,0,0,.06)", borderTop:`4px solid ${k.color}` }}>
                  <div style={{ fontSize:30, fontWeight:700, color:k.color }}>{k.val}</div>
                  <div style={{ fontSize:12, color:"#64748b", marginTop:4, fontWeight:500 }}>{k.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
              {/* Por estado */}
              <div style={{ background:"white", borderRadius:14, padding:22, boxShadow:"0 1px 4px rgba(0,0,0,.06)" }}>
                <div style={{ fontWeight:700, marginBottom:16, fontSize:14 }}>Casos por Estado</div>
                {ESTADOS.map(e => {
                  const n = casos.filter(c=>c.estado===e).length;
                  const pct = casos.length ? Math.round(n/casos.length*100) : 0;
                  const cfg = estadoCfg[e];
                  return (
                    <div key={e} style={{ marginBottom:12 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:5 }}>
                        <span style={{ color: cfg.text, background: cfg.bg, padding:"2px 10px", borderRadius:20, fontWeight:600, fontSize:11 }}>{e}</span>
                        <span style={{ fontWeight:700, fontSize:13 }}>{n}</span>
                      </div>
                      <div style={{ background:"#f1f5f9", borderRadius:99, height:6 }}>
                        <div style={{ background: cfg.text, width:`${pct}%`, height:6, borderRadius:99, transition:"width .4s" }}/>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Ações urgentes */}
              <div style={{ background:"white", borderRadius:14, padding:22, boxShadow:"0 1px 4px rgba(0,0,0,.06)" }}>
                <div style={{ fontWeight:700, marginBottom:16, fontSize:14, display:"flex", alignItems:"center", gap:8 }}>
                  Ações em Atraso
                  {urgentes.length > 0 && <span style={{ background:"#ef4444", color:"white", borderRadius:99, fontSize:11, padding:"1px 8px", fontWeight:700 }}>{urgentes.length}</span>}
                </div>
                {urgentes.length === 0 ? (
                  <div style={{ color:"#94a3b8", fontSize:13, marginTop:20, textAlign:"center" }}>Sem ações em atraso</div>
                ) : urgentes.map(c => (
                  <div key={c.id} onClick={() => { setDetailCaso(c); setTab("casos"); }} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid #f1f5f9", cursor:"pointer" }}>
                    <div>
                      <div style={{ fontWeight:600, fontSize:13 }}>{c.nome}</div>
                      <div style={{ fontSize:11, color:"#64748b" }}>{c.proximaAcao}</div>
                    </div>
                    <div style={{ fontSize:11, color:"#ef4444", fontWeight:600 }}>{c.dataProximaAcao}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Export buttons */}
            <div style={{ marginTop:24, display:"flex", gap:10 }}>
              <button onClick={() => exportCSV(casos, contactos)}
                style={{ background:"white", border:"1.5px solid #e2e8f0", padding:"10px 18px", borderRadius:10, cursor:"pointer", fontWeight:600, fontSize:13, fontFamily:"'DM Sans',sans-serif", color:"#1e3a5f" }}>
                Exportar Casos (CSV)
              </button>
              <button onClick={() => exportContactosCSV(contactos)}
                style={{ background:"white", border:"1.5px solid #e2e8f0", padding:"10px 18px", borderRadius:10, cursor:"pointer", fontWeight:600, fontSize:13, fontFamily:"'DM Sans',sans-serif", color:"#1e3a5f" }}>
                Exportar Contactos (CSV)
              </button>
            </div>
          </div>
        )}

        {/* ── CASOS ── */}
        {tab === "casos" && (
          <div>
            {/* Toolbar */}
            <div style={{ display:"flex", gap:10, marginBottom:20, flexWrap:"wrap", alignItems:"center" }}>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Pesquisar aluno ou ID..."
                style={{ flex:1, minWidth:180, padding:"10px 14px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:13, fontFamily:"'DM Sans',sans-serif", outline:"none" }} />
              <select value={filterEstado} onChange={e=>setFilterEstado(e.target.value)}
                style={{ padding:"10px 12px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:13, fontFamily:"'DM Sans',sans-serif", background:"white" }}>
                <option>Todos</option>
                {ESTADOS.map(e=><option key={e}>{e}</option>)}
              </select>
              <select value={filterPrio} onChange={e=>setFilterPrio(e.target.value)}
                style={{ padding:"10px 12px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:13, fontFamily:"'DM Sans',sans-serif", background:"white" }}>
                <option>Todos</option>
                {PRIORIDADES.map(p=><option key={p}>{p}</option>)}
              </select>
              <button onClick={() => setCasoModal("new")}
                style={{ background:"#1e3a5f", color:"white", border:"none", padding:"10px 20px", borderRadius:10, cursor:"pointer", fontWeight:600, fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>
                + Novo Caso
              </button>
            </div>

            {/* Cards */}
            <div style={{ display:"grid", gap:12 }}>
              {filtered.length === 0 && <div style={{ textAlign:"center", color:"#94a3b8", padding:40 }}>Nenhum caso encontrado.</div>}
              {filtered.map(c => {
                const p = prio[c.prioridade] || prio.Média;
                const eC = estadoCfg[c.estado] || {};
                const atrasado = c.dataProximaAcao && c.dataProximaAcao <= today && c.estado !== "Encerrado";
                return (
                  <div key={c.id} onClick={() => setDetailCaso(c)}
                    style={{ background:"white", borderRadius:14, padding:"16px 20px", boxShadow:"0 1px 4px rgba(0,0,0,.06)", cursor:"pointer", border: atrasado ? "1.5px solid #fca5a5" : "1.5px solid transparent", transition:"box-shadow .15s" }}
                    onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,.1)"}
                    onMouseLeave={e=>e.currentTarget.style.boxShadow="0 1px 4px rgba(0,0,0,.06)"}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:8 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                        <div style={{ width:40, height:40, borderRadius:10, background:"#e8f0fb", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:"#1e3a5f", fontSize:14, flexShrink:0 }}>
                          {c.nome.split(" ").map(n=>n[0]).join("").slice(0,2)}
                        </div>
                        <div>
                          <div style={{ fontWeight:700, fontSize:15 }}>{c.nome} <span style={{ color:"#94a3b8", fontWeight:400, fontSize:12 }}>{c.id}</span></div>
                          <div style={{ fontSize:12, color:"#64748b" }}>{c.turma} | EE: {c.nomeEE}</div>
                        </div>
                      </div>
                      <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                        <span style={{ background:p.bg, color:p.text, padding:"3px 10px", borderRadius:99, fontSize:11, fontWeight:600 }}>{c.prioridade}</span>
                        <span style={{ background:eC.bg, color:eC.text, padding:"3px 10px", borderRadius:99, fontSize:11, fontWeight:600 }}>{c.estado}</span>
                        {atrasado && <span style={{ background:"#fee2e2", color:"#991b1b", padding:"3px 10px", borderRadius:99, fontSize:11, fontWeight:600 }}>Em atraso</span>}
                      </div>
                    </div>
                    {c.motivo && <div style={{ marginTop:10, fontSize:12, color:"#64748b", borderTop:"1px solid #f1f5f9", paddingTop:10 }}>{c.motivo}</div>}
                    {c.proximaAcao && <div style={{ marginTop:6, fontSize:12, color: atrasado?"#ef4444":"#1e3a5f", fontWeight:500 }}>Próx.: {c.proximaAcao} {c.dataProximaAcao && `(${c.dataProximaAcao})`}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── CONTACTOS ── */}
        {tab === "contactos" && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20, flexWrap:"wrap", gap:10 }}>
              <div style={{ fontWeight:700, fontSize:16 }}>Histórico de Contactos</div>
              <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
                <input value={searchContactos} onChange={e=>setSearchContactos(e.target.value)} placeholder="Pesquisar contactos..."
                  style={{ minWidth:200, padding:"10px 14px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:13, fontFamily:"'DM Sans',sans-serif", outline:"none" }} />
                <button onClick={() => setContactModal({ ...EMPTY_CONTACT })}
                  style={{ background:"#1e3a5f", color:"white", border:"none", padding:"10px 20px", borderRadius:10, cursor:"pointer", fontWeight:600, fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>
                  + Novo Contacto
                </button>
              </div>
            </div>
            <div style={{ display:"grid", gap:10 }}>
              {filteredContactos.length === 0 && <div style={{ textAlign:"center", color:"#94a3b8", padding:40 }}>Sem contactos encontrados.</div>}
              {[...filteredContactos].reverse().map(ct => (
                <div key={ct.id} style={{ background:"white", borderRadius:12, padding:"16px 20px", boxShadow:"0 1px 4px rgba(0,0,0,.06)" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:8 }}>
                    <div>
                      <div style={{ fontWeight:700, fontSize:14 }}>{ct.nomeAluno} <span style={{ color:"#94a3b8", fontWeight:400, fontSize:11 }}>{ct.idCaso}</span></div>
                      <div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>{ct.data} | {ct.tipo}</div>
                    </div>
                    <div style={{ display:"flex", gap:8 }}>
                      <button onClick={() => setContactModal(ct)} style={{ background:"#f1f5f9", border:"none", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Editar</button>
                      <button onClick={() => saveContactos(contactos.filter(c=>c.id!==ct.id))} style={{ background:"#fee2e2", color:"#991b1b", border:"none", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Eliminar</button>
                    </div>
                  </div>
                  {ct.sumario && <div style={{ marginTop:10, fontSize:13, color:"#374151", borderTop:"1px solid #f1f5f9", paddingTop:10 }}>{ct.sumario}</div>}
                  {ct.proximoPasso && <div style={{ marginTop:6, fontSize:12, color:"#1e3a5f", fontWeight:500 }}>Próx.: {ct.proximoPasso}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── DETAIL MODAL ── */}
      {detailCaso && (
        <Modal onClose={() => setDetailCaso(null)}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20, flexWrap:"wrap", gap:10 }}>
            <div>
              <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:22 }}>{detailCaso.nome}</div>
              <div style={{ color:"#64748b", fontSize:13 }}>{detailCaso.id} | {detailCaso.turma}</div>
            </div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              <button onClick={() => printCaso(detailCaso, contactos)} style={{ background:"#f1f5f9", border:"none", borderRadius:8, padding:"8px 14px", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontSize:13 }}>Imprimir</button>
              <button onClick={() => { setCasoModal(detailCaso); setDetailCaso(null); }} style={{ background:"#f1f5f9", border:"none", borderRadius:8, padding:"8px 14px", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontSize:13 }}>Editar</button>
              <button onClick={() => setConfirmDelete(detailCaso.id)} style={{ background:"#fee2e2", color:"#991b1b", border:"none", borderRadius:8, padding:"8px 14px", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontSize:13 }}>Eliminar</button>
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            {[
              ["Estado", detailCaso.estado], ["Prioridade", detailCaso.prioridade],
              ["Sexo", detailCaso.sexo], ["Data Nasc.", detailCaso.dataNasc],
              ["Nacionalidade", detailCaso.nacionalidade], ["Concelho", detailCaso.concelho],
              ["ASE", detailCaso.ase], ["Ano Letivo Sinalização", detailCaso.anoLetivo],
              ["Tipologia", detailCaso.tipologia], ["Data Entrada", detailCaso.dataEntrada],
              ["EE", detailCaso.nomeEE], ["Contacto EE", detailCaso.contactoEE],
              ["Último Contacto", detailCaso.ultimoContacto], ["Próxima Ação", detailCaso.proximaAcao],
              ["Data Próx. Ação", detailCaso.dataProximaAcao], ["Entidades", detailCaso.entidades],
              ["Técnico", detailCaso.tecnico], ["Encerramento", detailCaso.dataEncerramento || "—"],
            ].map(([label, val]) => (
              <div key={label} style={{ background:"#f8fafc", borderRadius:8, padding:"10px 14px" }}>
                <div style={{ fontSize:11, color:"#94a3b8", fontWeight:600, textTransform:"uppercase", letterSpacing:0.5 }}>{label}</div>
                <div style={{ fontSize:13, fontWeight:600, marginTop:3 }}>{val || "—"}</div>
              </div>
            ))}
          </div>
          {detailCaso.motivo && <InfoBlock label="Motivo" val={detailCaso.motivo}/>}
          {detailCaso.observacoes && <InfoBlock label="Observações" val={detailCaso.observacoes}/>}
          {detailCaso.documentos && <InfoBlock label="Documentos Associados" val={detailCaso.documentos}/>}
          {/* Contactos do caso — Timeline */}
          <div style={{ marginTop:20 }}>
            <div style={{ fontWeight:700, marginBottom:12, fontSize:14, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span>Contactos deste caso</span>
              <button onClick={() => { setContactModal({ ...EMPTY_CONTACT, idCaso: detailCaso.id, nomeAluno: detailCaso.nome }); }}
                style={{ background:"#e8f0fb", color:"#1e3a5f", border:"none", borderRadius:8, padding:"6px 14px", cursor:"pointer", fontSize:12, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>
                + Contacto
              </button>
            </div>
            {contactos.filter(c=>c.idCaso===detailCaso.id).length === 0
              ? <div style={{ color:"#94a3b8", fontSize:13 }}>Sem contactos registados.</div>
              : <div style={{ borderLeft:"3px solid #dbeafe", paddingLeft:16, marginLeft:6 }}>
                  {contactos.filter(c=>c.idCaso===detailCaso.id).sort((a,b) => b.data.localeCompare(a.data)).map(ct => (
                    <div key={ct.id} style={{ background:"#f8fafc", borderRadius:10, padding:"12px 14px", marginBottom:10, position:"relative" }}>
                      <div style={{ position:"absolute", left:-24, top:16, width:10, height:10, borderRadius:99, background:"#1e3a5f", border:"2px solid white" }}/>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div style={{ fontWeight:600, fontSize:13 }}>{ct.data} | {ct.tipo}</div>
                        <button onClick={() => setContactModal(ct)} style={{ background:"#e2e8f0", border:"none", borderRadius:6, padding:"3px 10px", cursor:"pointer", fontSize:11, fontFamily:"'DM Sans',sans-serif" }}>Editar</button>
                      </div>
                      {ct.intervenientes && <div style={{ fontSize:11, color:"#94a3b8", marginTop:3 }}>Intervenientes: {ct.intervenientes}</div>}
                      <div style={{ fontSize:12, color:"#64748b", marginTop:5 }}>{ct.sumario}</div>
                      {ct.proximoPasso && <div style={{ fontSize:12, color:"#1e3a5f", fontWeight:500, marginTop:4 }}>Próx.: {ct.proximoPasso}</div>}
                    </div>
                  ))}
                </div>
            }
          </div>
        </Modal>
      )}

      {/* ── CASO FORM MODAL ── */}
      {casoModal && <CasoFormModal initial={casoModal === "new" ? EMPTY_CASO : casoModal} onSave={saveCaso} onClose={() => setCasoModal(null)} />}

      {/* ── CONTACT FORM MODAL ── */}
      {contactModal && <ContactFormModal initial={contactModal} casos={casos} onSave={saveContact} onClose={() => setContactModal(null)} />}

      {/* ── CONFIRM DELETE ── */}
      {confirmDelete && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div style={{ background:"white", borderRadius:16, padding:28, width:320, textAlign:"center" }}>
            <div style={{ fontSize:36, marginBottom:12 }}>Atenção</div>
            <div style={{ fontWeight:700, fontSize:16, marginBottom:8 }}>Eliminar caso?</div>
            <div style={{ color:"#64748b", fontSize:13, marginBottom:20 }}>Esta ação não pode ser desfeita. Todos os contactos associados serão eliminados.</div>
            <div style={{ display:"flex", gap:10 }}>
              <button onClick={() => setConfirmDelete(null)} style={{ flex:1, padding:"10px 0", borderRadius:10, border:"1.5px solid #e2e8f0", background:"white", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>Cancelar</button>
              <button onClick={() => deleteCaso(confirmDelete)} style={{ flex:1, padding:"10px 0", borderRadius:10, border:"none", background:"#ef4444", color:"white", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoBlock({ label, val }) {
  return (
    <div style={{ background:"#f8fafc", borderRadius:8, padding:"10px 14px", marginTop:10 }}>
      <div style={{ fontSize:11, color:"#94a3b8", fontWeight:600, textTransform:"uppercase", letterSpacing:0.5 }}>{label}</div>
      <div style={{ fontSize:13, marginTop:3 }}>{val}</div>
    </div>
  );
}

function Modal({ children, onClose }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.45)", zIndex:100, display:"flex", alignItems:"flex-start", justifyContent:"center", padding:"20px 16px", overflowY:"auto" }}>
      <div style={{ background:"white", borderRadius:18, width:"100%", maxWidth:620, padding:28, position:"relative" }}>
        <button onClick={onClose} style={{ position:"absolute", top:18, right:18, background:"#f1f5f9", border:"none", borderRadius:8, width:32, height:32, cursor:"pointer", fontSize:16 }}>✕</button>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children, required }) {
  return (
    <div>
      <label style={{ display:"block", fontSize:11, fontWeight:600, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5, marginBottom:5 }}>
        {label} {required && <span style={{ color:"#ef4444" }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const inputStyle = { width:"100%", padding:"9px 12px", borderRadius:9, border:"1.5px solid #e2e8f0", fontSize:13, fontFamily:"'DM Sans',sans-serif", outline:"none", boxSizing:"border-box" };
const inputErrorStyle = { ...inputStyle, border:"1.5px solid #fca5a5", background:"#fef2f2" };

function CasoFormModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState({ ...initial });
  const [errors, setErrors] = useState({});
  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: false }));
  };

  function validate() {
    const errs = {};
    if (!form.nome.trim()) errs.nome = true;
    if (!form.turma.trim()) errs.turma = true;
    if (!form.dataEntrada) errs.dataEntrada = true;
    if (!form.motivo.trim()) errs.motivo = true;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSave() {
    if (validate()) onSave(form);
  }

  return (
    <Modal onClose={onClose}>
      <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:20, marginBottom:20 }}>{initial.id ? "Editar Caso" : "Novo Caso"}</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <Field label="Nome do Aluno" required><input style={errors.nome ? inputErrorStyle : inputStyle} value={form.nome} onChange={e=>set("nome",e.target.value)}/></Field>
        <Field label="Ano / Turma" required><input style={errors.turma ? inputErrorStyle : inputStyle} value={form.turma} onChange={e=>set("turma",e.target.value)}/></Field>
        <Field label="Sexo">
          <select style={inputStyle} value={form.sexo} onChange={e=>set("sexo",e.target.value)}>
            <option value="">—</option>
            {SEXOS.map(s=><option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Data de Nascimento"><input type="date" style={inputStyle} value={form.dataNasc} onChange={e=>set("dataNasc",e.target.value)}/></Field>
        <Field label="Nacionalidade"><input style={inputStyle} value={form.nacionalidade} onChange={e=>set("nacionalidade",e.target.value)} placeholder="Ex: Portuguesa"/></Field>
        <Field label="Concelho"><input style={inputStyle} value={form.concelho} onChange={e=>set("concelho",e.target.value)} placeholder="Ex: Lisboa"/></Field>
        <Field label="ASE (Escalão)">
          <select style={inputStyle} value={form.ase} onChange={e=>set("ase",e.target.value)}>
            <option value="">—</option>
            {ASE_ESCALOES.map(a=><option key={a}>{a}</option>)}
          </select>
        </Field>
        <Field label="Ano Letivo Sinalização">
          <select style={inputStyle} value={form.anoLetivo} onChange={e=>set("anoLetivo",e.target.value)}>
            <option value="">—</option>
            {ANOS_LETIVOS.map(a=><option key={a}>{a}</option>)}
          </select>
        </Field>
        <Field label="Tipologia da Sinalização">
          <select style={inputStyle} value={form.tipologia} onChange={e=>set("tipologia",e.target.value)}>
            <option value="">—</option>
            {TIPOLOGIAS.map(t=><option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Data de Entrada" required><input type="date" style={errors.dataEntrada ? inputErrorStyle : inputStyle} value={form.dataEntrada} onChange={e=>set("dataEntrada",e.target.value)}/></Field>
        <Field label="Nome do EE"><input style={inputStyle} value={form.nomeEE} onChange={e=>set("nomeEE",e.target.value)}/></Field>
        <Field label="Contacto EE"><input style={inputStyle} value={form.contactoEE} onChange={e=>set("contactoEE",e.target.value)}/></Field>
        <Field label="Estado">
          <select style={inputStyle} value={form.estado} onChange={e=>set("estado",e.target.value)}>
            {ESTADOS.map(e=><option key={e}>{e}</option>)}
          </select>
        </Field>
        <Field label="Prioridade">
          <select style={inputStyle} value={form.prioridade} onChange={e=>set("prioridade",e.target.value)}>
            {PRIORIDADES.map(p=><option key={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="Técnico Responsável"><input style={inputStyle} value={form.tecnico} onChange={e=>set("tecnico",e.target.value)}/></Field>
        <Field label="Entidades Externas"><input style={inputStyle} value={form.entidades} onChange={e=>set("entidades",e.target.value)}/></Field>
        <Field label="Próxima Ação"><input style={inputStyle} value={form.proximaAcao} onChange={e=>set("proximaAcao",e.target.value)}/></Field>
        <Field label="Data da Próxima Ação"><input type="date" style={inputStyle} value={form.dataProximaAcao} onChange={e=>set("dataProximaAcao",e.target.value)}/></Field>
      </div>
      <div style={{ marginTop:14 }}>
        <Field label="Motivo de Referenciação" required><textarea style={{ ...(errors.motivo ? inputErrorStyle : inputStyle), minHeight:60, resize:"vertical" }} value={form.motivo} onChange={e=>set("motivo",e.target.value)}/></Field>
      </div>
      <div style={{ marginTop:14 }}>
        <Field label="Documentos Associados"><textarea style={{ ...inputStyle, minHeight:40, resize:"vertical" }} value={form.documentos || ""} onChange={e=>set("documentos",e.target.value)} placeholder="Ex: Sinalização CPCJ, Relatório SPO, Ofício n.º..."/></Field>
      </div>
      <div style={{ marginTop:14 }}>
        <Field label="Observações"><textarea style={{ ...inputStyle, minHeight:60, resize:"vertical" }} value={form.observacoes} onChange={e=>set("observacoes",e.target.value)}/></Field>
      </div>
      {form.estado === "Encerrado" && (
        <div style={{ marginTop:14 }}>
          <Field label="Data de Encerramento"><input type="date" style={inputStyle} value={form.dataEncerramento} onChange={e=>set("dataEncerramento",e.target.value)}/></Field>
        </div>
      )}
      {Object.keys(errors).length > 0 && (
        <div style={{ marginTop:12, color:"#ef4444", fontSize:12, fontWeight:500 }}>Preenche os campos obrigatórios assinalados com *</div>
      )}
      <div style={{ display:"flex", gap:10, marginTop:22 }}>
        <button onClick={onClose} style={{ flex:1, padding:"11px 0", borderRadius:10, border:"1.5px solid #e2e8f0", background:"white", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>Cancelar</button>
        <button onClick={handleSave} style={{ flex:2, padding:"11px 0", borderRadius:10, border:"none", background:"#1e3a5f", color:"white", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:14 }}>Guardar</button>
      </div>
    </Modal>
  );
}

function ContactFormModal({ initial, casos, onSave, onClose }) {
  const [form, setForm] = useState({ ...initial });
  const [errors, setErrors] = useState({});
  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: false }));
  };
  function onCasoChange(id) {
    const c = casos.find(x=>x.id===id);
    set("idCaso", id);
    if (c) set("nomeAluno", c.nome);
  }

  function validate() {
    const errs = {};
    if (!form.idCaso) errs.idCaso = true;
    if (!form.data) errs.data = true;
    if (!form.sumario.trim()) errs.sumario = true;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSave() {
    if (validate()) onSave(form);
  }

  return (
    <Modal onClose={onClose}>
      <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:20, marginBottom:20 }}>Registar Contacto</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <Field label="Caso" required>
          <select style={errors.idCaso ? inputErrorStyle : inputStyle} value={form.idCaso} onChange={e=>onCasoChange(e.target.value)}>
            <option value="">Selecionar caso...</option>
            {casos.map(c=><option key={c.id} value={c.id}>{c.id} — {c.nome}</option>)}
          </select>
        </Field>
        <Field label="Data" required><input type="date" style={errors.data ? inputErrorStyle : inputStyle} value={form.data} onChange={e=>set("data",e.target.value)}/></Field>
        <Field label="Tipo de Contacto">
          <select style={inputStyle} value={form.tipo} onChange={e=>set("tipo",e.target.value)}>
            {TIPOS_CONTACTO.map(t=><option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Técnico"><input style={inputStyle} value={form.tecnico} onChange={e=>set("tecnico",e.target.value)}/></Field>
      </div>
      <div style={{ marginTop:14 }}>
        <Field label="Intervenientes"><input style={inputStyle} value={form.intervenientes} onChange={e=>set("intervenientes",e.target.value)} placeholder="Ex: EE, Diretora de Turma, CPCJ..."/></Field>
      </div>
      <div style={{ marginTop:14 }}>
        <Field label="Sumário" required><textarea style={{ ...(errors.sumario ? inputErrorStyle : inputStyle), minHeight:80, resize:"vertical" }} value={form.sumario} onChange={e=>set("sumario",e.target.value)}/></Field>
      </div>
      <div style={{ marginTop:14 }}>
        <Field label="Próximo Passo"><input style={inputStyle} value={form.proximoPasso} onChange={e=>set("proximoPasso",e.target.value)}/></Field>
      </div>
      {Object.keys(errors).length > 0 && (
        <div style={{ marginTop:12, color:"#ef4444", fontSize:12, fontWeight:500 }}>Preenche os campos obrigatórios assinalados com *</div>
      )}
      <div style={{ display:"flex", gap:10, marginTop:22 }}>
        <button onClick={onClose} style={{ flex:1, padding:"11px 0", borderRadius:10, border:"1.5px solid #e2e8f0", background:"white", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>Cancelar</button>
        <button onClick={handleSave} style={{ flex:2, padding:"11px 0", borderRadius:10, border:"none", background:"#1e3a5f", color:"white", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:14 }}>Guardar</button>
      </div>
    </Modal>
  );
}
