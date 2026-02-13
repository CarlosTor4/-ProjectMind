-- ==============================================================================
-- SCRIPT DE CORREÇÃO DE POLÍTICAS (RODAR NO SQL EDITOR DO SUPABASE)
-- Correção do erro "infinite recursion" e "policy already exists"
-- ==============================================================================

-- 1. Remover políticas antigas para evitar erro de duplicidade (42710)
DROP POLICY IF EXISTS "Usuarios podem ver a si mesmos" ON usuarios;
DROP POLICY IF EXISTS "Professores gerenciam seus projetos" ON projetos;
DROP POLICY IF EXISTS "Alunos veem seus projetos" ON projetos;
DROP POLICY IF EXISTS "Professores gerenciam alunos de seus projetos" ON alunos;
DROP POLICY IF EXISTS "Alunos veem seus proprios registros" ON alunos;
DROP POLICY IF EXISTS "Professores veem textos de seus projetos" ON pre_projeto_textos;
DROP POLICY IF EXISTS "Alunos gerenciam seus proprios textos" ON pre_projeto_textos;
DROP POLICY IF EXISTS "Professores sugerem notas" ON notas_alunos;
DROP POLICY IF EXISTS "Alunos veem suas notas" ON notas_alunos;

-- 2. Recriar políticas com correção de recursão infinita (Ciclo Projetos <-> Alunos)

-- Usuarios
CREATE POLICY "Usuarios podem ver a si mesmos" ON usuarios FOR SELECT USING (auth.uid() = id);

-- Projetos
-- Professor vê seus projetos diretamente
CREATE POLICY "Professores gerenciam seus projetos" ON projetos FOR ALL USING (professor_id = auth.uid());

-- Aluno vê projetos onde está matriculado (com guarda para evitar recursão se for professor)
CREATE POLICY "Alunos veem seus projetos" ON projetos FOR SELECT USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'aluno'
    AND
    EXISTS (SELECT 1 FROM alunos WHERE alunos.projeto_id = projetos.id AND alunos.usuario_id = auth.uid())
);

-- Alunos
-- Professor vê alunos dos seus projetos (com guarda)
CREATE POLICY "Professores gerenciam alunos de seus projetos" ON alunos FOR ALL USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'professor'
    AND
    EXISTS (SELECT 1 FROM projetos WHERE projetos.id = alunos.projeto_id AND projetos.professor_id = auth.uid())
);

-- Aluno vê seu próprio registro
CREATE POLICY "Alunos veem seus proprios registros" ON alunos FOR SELECT USING (usuario_id = auth.uid());

-- Textos
-- Professor vê textos dos seus projetos (com guarda)
CREATE POLICY "Professores veem textos de seus projetos" ON pre_projeto_textos FOR SELECT USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'professor'
    AND
    EXISTS (SELECT 1 FROM projetos WHERE projetos.id = pre_projeto_textos.projeto_id AND projetos.professor_id = auth.uid())
);

-- Aluno gerencia seus textos (com guarda)
CREATE POLICY "Alunos gerenciam seus proprios textos" ON pre_projeto_textos FOR ALL USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'aluno'
    AND
    EXISTS (SELECT 1 FROM alunos WHERE alunos.id = pre_projeto_textos.aluno_id AND alunos.usuario_id = auth.uid())
);

-- Notas
-- Professor sugere notas (com guarda)
CREATE POLICY "Professores sugerem notas" ON notas_alunos FOR ALL USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'professor'
    AND
    EXISTS (SELECT 1 FROM alunos JOIN projetos ON projetos.id = alunos.projeto_id WHERE alunos.id = notas_alunos.aluno_id AND projetos.professor_id = auth.uid())
);

-- Aluno vê suas notas (com guarda)
CREATE POLICY "Alunos veem suas notas" ON notas_alunos FOR SELECT USING (
    (SELECT perfil FROM usuarios WHERE id = auth.uid()) = 'aluno'
    AND
    EXISTS (SELECT 1 FROM alunos WHERE alunos.id = notas_alunos.aluno_id AND alunos.usuario_id = auth.uid())
);
