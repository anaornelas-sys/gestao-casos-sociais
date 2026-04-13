-- ============================================================
-- Gestão de Casos Sociais — Schema para Supabase
-- Executar no SQL Editor do Supabase (supabase.com > projeto > SQL Editor)
-- ============================================================

-- Tabela de casos
CREATE TABLE casos (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  turma TEXT NOT NULL,
  data_nasc DATE,
  nome_ee TEXT DEFAULT '',
  contacto_ee TEXT DEFAULT '',
  data_entrada DATE NOT NULL,
  motivo TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'Em Triagem',
  prioridade TEXT NOT NULL DEFAULT 'Média',
  tecnico TEXT DEFAULT '',
  ultimo_contacto DATE,
  proxima_acao TEXT DEFAULT '',
  data_proxima_acao DATE,
  entidades TEXT DEFAULT '',
  observacoes TEXT DEFAULT '',
  data_encerramento DATE,
  documentos TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de contactos
CREATE TABLE contactos (
  id TEXT PRIMARY KEY,
  id_caso TEXT NOT NULL REFERENCES casos(id) ON DELETE CASCADE,
  nome_aluno TEXT NOT NULL,
  data DATE NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'Reunião presencial',
  intervenientes TEXT DEFAULT '',
  sumario TEXT NOT NULL,
  proximo_passo TEXT DEFAULT '',
  tecnico TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para pesquisas rápidas
CREATE INDEX idx_casos_estado ON casos(estado);
CREATE INDEX idx_casos_prioridade ON casos(prioridade);
CREATE INDEX idx_contactos_id_caso ON contactos(id_caso);

-- ============================================================
-- Row Level Security (RLS)
-- Por agora, permitir acesso total (app sem autenticação)
-- Mais tarde podes adicionar login e restringir por utilizador
-- ============================================================
ALTER TABLE casos ENABLE ROW LEVEL SECURITY;
ALTER TABLE contactos ENABLE ROW LEVEL SECURITY;

-- Política: permitir tudo (acesso anónimo ativo no Supabase)
CREATE POLICY "Acesso total casos" ON casos
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Acesso total contactos" ON contactos
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- Dados de demonstração (opcional — podes apagar depois)
-- ============================================================
INSERT INTO casos (id, nome, turma, data_nasc, nome_ee, contacto_ee, data_entrada, motivo, estado, prioridade, tecnico, ultimo_contacto, proxima_acao, data_proxima_acao, entidades, observacoes, documentos) VALUES
  ('C001', 'Ana Silva', '10.º A', '2008-03-12', 'Maria Silva', '912 345 678', '2024-09-15', 'Absentismo escolar recorrente', 'Em Acompanhamento', 'Alta', 'Assistente Social', '2025-03-20', 'Reunião com EE', '2025-04-02', 'CPCJ', 'Família monoparental com dificuldades económicas', ''),
  ('C002', 'João Santos', '11.º B', '2007-07-25', 'Pedro Santos', '934 567 890', '2024-10-01', 'Comportamento disruptivo', 'Em Acompanhamento', 'Média', 'Assistente Social', '2025-03-18', 'Contacto telefónico EE', '2025-03-28', 'GAAF', 'Acompanhamento psicológico em curso', ''),
  ('C003', 'Beatriz Costa', '9.º C', '2008-11-08', 'Carla Costa', '961 234 567', '2024-11-10', 'Suspeita de negligência familiar', 'Referenciado', 'Alta', 'Assistente Social', '2025-03-15', 'Aguardar resposta CPCJ', '2025-04-05', 'CPCJ, Seg. Social', 'Processo aberto na CPCJ a 12/01/2025', 'Sinalização CPCJ (12/01/2025)'),
  ('C004', 'Miguel Ferreira', '12.º A', '2006-04-30', 'Ana Ferreira', '916 789 012', '2025-01-20', 'Dificuldades económicas / apoio ASE', 'Em Triagem', 'Baixa', 'Assistente Social', '2025-03-22', 'Verificar documentos ASE', '2025-03-31', '', 'Pedido de escalão A — aguarda documentação', ''),
  ('C005', 'Sofia Rodrigues', '10.º D', '2008-06-14', 'Rui Rodrigues', '925 678 901', '2025-02-05', 'Isolamento social / bullying', 'Em Acompanhamento', 'Média', 'Assistente Social', '2025-03-19', 'Sessão de mediação', '2025-04-03', 'SPO', 'A trabalhar com SPO e diretora de turma', '');

INSERT INTO contactos (id, id_caso, nome_aluno, data, tipo, intervenientes, sumario, proximo_passo, tecnico) VALUES
  ('ct1', 'C001', 'Ana Silva', '2024-09-15', 'Reunião presencial', 'EE, Diretora de Turma', 'Primeira reunião. Identificadas dificuldades económicas e ausências.', 'Contactar CPCJ', 'AS'),
  ('ct2', 'C002', 'João Santos', '2024-10-05', 'Reunião presencial', 'Aluno, DT', 'Sessão de mediação de conflitos. Aluno mostra abertura para mudança.', 'Encaminhar para GAAF', 'AS'),
  ('ct3', 'C003', 'Beatriz Costa', '2024-11-20', 'Articulação externa', 'CPCJ', 'Sinalização enviada. CPCJ abre processo.', 'Aguardar visita domiciliária', 'AS');
