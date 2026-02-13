-- ============================================
-- MIGRATION COMPLETA DO PROJECTMIND
-- Sistema de pré-projeto de pesquisa bibliográfica
-- ============================================

-- Ativar extensão para UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabela de USUARIOS (se não existir)
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome TEXT,
    email TEXT UNIQUE,
    perfil TEXT CHECK (perfil IN ('aluno','professor')),
    foto_url TEXT,
    escola TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabela de PROJETOS
CREATE TABLE IF NOT EXISTS projetos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    professor_id UUID REFERENCES usuarios(id),
    titulo_provisorio TEXT,
    escola TEXT,
    curso TEXT,
    turma TEXT,
    grau TEXT CHECK (grau IN ('fundamental', 'medio', 'tecnico')),
    ano TEXT,
    data_inicio DATE,
    data_entrega DATE,
    status TEXT DEFAULT 'em_andamento' CHECK (status IN ('em_andamento', 'bloqueado', 'liberado_professor', 'avaliado', 'finalizado')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tabela de ALUNOS (Vinculação Usuário <-> Projeto)
CREATE TABLE IF NOT EXISTS alunos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    projeto_id UUID REFERENCES projetos(id) ON DELETE CASCADE,
    usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    nome TEXT,
    email TEXT,
    serie TEXT,
    turma TEXT,
    turno TEXT CHECK (turno IN ('matutino', 'vespertino', 'noturno', 'integral')),
    data_cadastro TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(projeto_id, usuario_id)
);

-- 4. Tabela de TEXTOS DO PRÉ-PROJETO
CREATE TABLE IF NOT EXISTS pre_projeto_textos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    projeto_id UUID REFERENCES projetos(id) ON DELETE CASCADE,
    aluno_id UUID REFERENCES alunos(id) ON DELETE CASCADE,
    campo TEXT NOT NULL CHECK (campo IN (
        'titulo', 'introducao', 'problema', 'objetivos', 
        'justificativa', 'metodologia', 'revisao', 'cronograma', 
        'orcamento', 'resultados', 'referencias', 'anexos'
    )),
    texto TEXT,
    ultima_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(projeto_id, aluno_id, campo)
);

-- 5. Tabela de PRAZOS POR ETAPA
CREATE TABLE IF NOT EXISTS prazos_etapas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    projeto_id UUID REFERENCES projetos(id) ON DELETE CASCADE,
    etapa TEXT NOT NULL,
    data_limite TIMESTAMP WITH TIME ZONE,
    bloqueado BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(projeto_id, etapa)
);

-- 6. Tabela de ROTEIRO DE BORDO
CREATE TABLE IF NOT EXISTS roteiro_bordo (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    projeto_id UUID REFERENCES projetos(id) ON DELETE CASCADE,
    data DATE NOT NULL,
    atividade_realizada TEXT,
    dificuldades TEXT,
    solucoes TEXT,
    professor_id UUID REFERENCES usuarios(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Tabela de NOTAS POR ALUNO
CREATE TABLE IF NOT EXISTS notas_alunos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    aluno_id UUID REFERENCES alunos(id) ON DELETE CASCADE,
    unidade INTEGER CHECK (unidade IN (1, 2, 3)),
    nota1 DECIMAL(4,2),
    nota2 DECIMAL(4,2),
    nota3 DECIMAL(4,2),
    nota4 DECIMAL(4,2),
    recuperacao DECIMAL(4,2),
    media DECIMAL(4,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(aluno_id, unidade)
);

-- 8. Tabela de COMENTÁRIOS
CREATE TABLE IF NOT EXISTS comentarios_etapas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    projeto_id UUID REFERENCES projetos(id) ON DELETE CASCADE,
    aluno_id UUID REFERENCES alunos(id) ON DELETE CASCADE,
    etapa TEXT NOT NULL,
    comentario TEXT,
    professor_id UUID REFERENCES usuarios(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. Tabela de LIBERAÇÃO DE ETAPAS (Manual)
CREATE TABLE IF NOT EXISTS liberacao_etapas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    projeto_id UUID REFERENCES projetos(id) ON DELETE CASCADE,
    etapa TEXT NOT NULL,
    liberada BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(projeto_id, etapa)
);

-- 10. Tabela de CONVITES
CREATE TABLE IF NOT EXISTS convites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    projeto_id UUID REFERENCES projetos(id) ON DELETE CASCADE,
    professor_id UUID REFERENCES usuarios(id),
    nome TEXT,
    email TEXT,
    status TEXT DEFAULT 'pendente',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS em todas as tabelas
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE projetos ENABLE ROW LEVEL SECURITY;
ALTER TABLE alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pre_projeto_textos ENABLE ROW LEVEL SECURITY;
ALTER TABLE prazos_etapas ENABLE ROW LEVEL SECURITY;
ALTER TABLE roteiro_bordo ENABLE ROW LEVEL SECURITY;
ALTER TABLE notas_alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE comentarios_etapas ENABLE ROW LEVEL SECURITY;
ALTER TABLE liberacao_etapas ENABLE ROW LEVEL SECURITY;

-- POLICIES (Simplificadas para evitar erros de coluna)

-- Usuarios
-- Usuarios
CREATE POLICY "Usuarios podem ver a si mesmos" ON usuarios FOR SELECT USING (auth.uid() = id);

-- Projetos
-- A política de professor é simples: ele vê o que é dele.
CREATE POLICY "Professores gerenciam seus projetos" ON projetos FOR ALL USING (professor_id = auth.uid());

-- A política de aluno podia causar recursão ao checar 'alunos' se 'alunos' checasse 'projetos'.
-- Adicionamos uma guarda: Só executa o EXISTS se o usuário for 'aluno'.
-- Isso previne que professores (ao listar projetos) entrem nessa lógica recursiva.
CREATE POLICY "Alunos veem seus projetos" ON projetos FOR SELECT USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'aluno'
    AND
    EXISTS (SELECT 1 FROM alunos WHERE alunos.projeto_id = projetos.id AND alunos.usuario_id = auth.uid())
);

-- Alunos
-- Guarda para 'professor': só checa projetos se for professor.
CREATE POLICY "Professores gerenciam alunos de seus projetos" ON alunos FOR ALL USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'professor'
    AND
    EXISTS (SELECT 1 FROM projetos WHERE projetos.id = alunos.projeto_id AND projetos.professor_id = auth.uid())
);

CREATE POLICY "Alunos veem seus proprios registros" ON alunos FOR SELECT USING (usuario_id = auth.uid());

-- Textos
-- Guarda para 'professor'
CREATE POLICY "Professores veem textos de seus projetos" ON pre_projeto_textos FOR SELECT USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'professor'
    AND
    EXISTS (SELECT 1 FROM projetos WHERE projetos.id = pre_projeto_textos.projeto_id AND projetos.professor_id = auth.uid())
);

-- Guarda para 'aluno'
CREATE POLICY "Alunos gerenciam seus proprios textos" ON pre_projeto_textos FOR ALL USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'aluno'
    AND
    EXISTS (SELECT 1 FROM alunos WHERE alunos.id = pre_projeto_textos.aluno_id AND alunos.usuario_id = auth.uid())
);

-- Notas
-- Guarda para 'professor'
CREATE POLICY "Professores sugerem notas" ON notas_alunos FOR ALL USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'professor'
    AND
    EXISTS (SELECT 1 FROM alunos JOIN projetos ON projetos.id = alunos.projeto_id WHERE alunos.id = notas_alunos.aluno_id AND projetos.professor_id = auth.uid())
);

-- Guarda para 'aluno'
CREATE POLICY "Alunos veem suas notas" ON notas_alunos FOR SELECT USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'aluno'
    AND
    EXISTS (SELECT 1 FROM alunos WHERE alunos.id = notas_alunos.aluno_id AND alunos.usuario_id = auth.uid())
);

-- Função de média automática
CREATE OR REPLACE FUNCTION atualizar_media_notas()
RETURNS TRIGGER AS $$
BEGIN
    NEW.media := (COALESCE(NEW.nota1, 0) + COALESCE(NEW.nota2, 0) + COALESCE(NEW.nota3, 0) + COALESCE(NEW.nota4, 0)) / 4;
    IF NEW.recuperacao IS NOT NULL AND NEW.recuperacao > NEW.media THEN
        NEW.media := NEW.recuperacao;
    END IF;
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_atualizar_media ON notas_alunos;
CREATE TRIGGER trigger_atualizar_media
BEFORE INSERT OR UPDATE ON notas_alunos
FOR EACH ROW
EXECUTE FUNCTION atualizar_media_notas();
