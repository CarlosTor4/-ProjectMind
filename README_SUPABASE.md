# Estrutura do Banco de Dados - ProjectMind

Crie estas tabelas no **SQL Editor** do seu Supabase para que o sistema funcione corretamente.

```sql
-- 1. Tabela de Usuários (Central)
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
    email TEXT UNIQUE,
    nome TEXT,
    perfil TEXT CHECK (perfil IN ('aluno', 'professor', 'admin')),
    escola TEXT,
    foto_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- (Tabelas 2-7 omitidas para brevidade no README, mas mantidas no banco)

-- POLÍTICAS DE SEGURANÇA (RLS) - USUÁRIOS
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public insert for registration" ON usuarios FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can view profiles" ON usuarios FOR SELECT USING (true); -- Necessário para professor buscar aluno por email
CREATE POLICY "Users can update own profile" ON usuarios FOR UPDATE USING (auth.uid() = id);

-- POLÍTICAS - PROJETOS
ALTER TABLE projetos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Professores gerenciam seus projetos" ON projetos FOR ALL USING (auth.uid() = professor_id);
CREATE POLICY "Alunos veem seus projetos" ON projetos FOR SELECT USING (id IN (SELECT projeto_id FROM alunos WHERE usuario_id = auth.uid()));

-- POLÍTICAS - ALUNOS
ALTER TABLE alunos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Professores gerenciam alunos do projeto" ON alunos FOR ALL USING (projeto_id IN (SELECT id FROM projetos WHERE professor_id = auth.uid()));
CREATE POLICY "Alunos veem seu proprio vinculo" ON alunos FOR SELECT USING (usuario_id = auth.uid());
```
