# 📚 ProjectMind - Sistema de Pré-Projeto de Pesquisa

## 🎯 Visão Geral

O **ProjectMind** é uma plataforma web educacional para orientar, acompanhar, corrigir e avaliar o **pré-projeto de pesquisa bibliográfica** de alunos do ensino fundamental, médio e técnico.

**Não é um editor de texto** — é um **Ambiente Digital de Orientação Científica Escolar** que:
- Guia a escrita por etapas
- Controla prazos
- Registra acompanhamento
- Calcula avaliações automaticamente

---

## 🚀 Como Executar

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Supabase
Crie um arquivo `.env` com suas credenciais:
```env
VITE_SUPABASE_URL=sua_url_aqui
VITE_SUPABASE_ANON_KEY=sua_chave_aqui
```

### 3. Executar Migration SQL
Copie o conteúdo de `supabase_migrations_completo.sql` e execute no **Supabase SQL Editor**.

### 4. Iniciar Aplicação
```bash
npm run dev
```

---

## 📊 Estrutura de Dados

### Tabela: `usuarios`
```sql
- id (UUID)
- nome (TEXT)
- email (TEXT)
- perfil (TEXT) → 'aluno' ou 'professor'
```

### Tabela: `projetos`
```sql
- id (UUID)
- professor_id (UUID)
- titulo_provisorio (TEXT)
- escola (TEXT)
- curso (TEXT)
- turma (TEXT)
- grau (TEXT) → 'fundamental', 'medio', 'tecnico'
- data_inicio (DATE)
- data_entrega (DATE)
- status (TEXT)
```

### Tabela: `alunos`
```sql
- id (UUID)
- projeto_id (UUID)
- usuario_id (UUID)
- nome (TEXT)
- email (TEXT)
- serie (TEXT)
- turma (TEXT)
- turno (TEXT) → 'matutino', 'vespertino', 'noturno', 'integral'
```

### Tabela: `pre_projeto_textos` ⭐ PRINCIPAL
```sql
- id (UUID)
- projeto_id (UUID)
- aluno_id (UUID)
- campo (TEXT) → etapa do projeto
- texto (TEXT) → conteúdo escrito pelo aluno
- ultima_atualizacao (TIMESTAMP)
```

**Campos possíveis:**
- `titulo` - Título Provisório
- `introducao` - Introdução
- `problema` - Problema de Pesquisa
- `objetivos` - Objetivos
- `justificativa` - Justificativa
- `metodologia` - Metodologia
- `revisao` - Referencial Teórico
- `cronograma` - Cronograma
- `orcamento` - Orçamento
- `resultados` - Resultados Esperados
- `referencias` - Referências
- `anexos` - Anexos

### Tabela: `prazos_etapas`
```sql
- id (UUID)
- projeto_id (UUID)
- etapa (TEXT)
- data_limite (TIMESTAMP)
- bloqueado (BOOLEAN)
```

### Tabela: `roteiro_bordo`
```sql
- id (UUID)
- projeto_id (UUID)
- data (DATE)
- atividade_realizada (TEXT)
- dificuldades (TEXT)
- solucoes (TEXT)
- professor_id (UUID)
```

### Tabela: `notas_alunos`
```sql
- id (UUID)
- aluno_id (UUID)
- unidade (INTEGER) → 1, 2 ou 3
- nota1, nota2, nota3, nota4 (DECIMAL)
- recuperacao (DECIMAL)
- media (DECIMAL) → calculada automaticamente
```

**Regra da Média:**
```
media = (nota1 + nota2 + nota3 + nota4) / 4
se recuperacao > media → usar recuperacao
```

### Tabela: `comentarios_etapas`
```sql
- id (UUID)
- projeto_id (UUID)
- aluno_id (UUID)
- etapa (TEXT)
- comentario (TEXT)
- professor_id (UUID)
```

---

## 👨‍🎓 Dashboard do Aluno

### Funcionalidades Implementadas

✅ **Visualização de Etapas em Cards**
- 12 cards representando as etapas do pré-projeto
- Indicador visual de status (verde: salvo, cinza: vazio, vermelho: bloqueado)

✅ **Editor de Texto por Etapa**
- Ao clicar em "Editar", abre editor limpo
- Autosave a cada 2 segundos
- Carrega texto existente do banco

✅ **Barra de Progresso**
- Mostra quantas etapas foram preenchidas
- Atualiza automaticamente

✅ **Visualização de Notas**
- Notas por unidade (1, 2, 3)
- Média calculada automaticamente
- Exibição de recuperação quando aplicável

✅ **Roteiro de Bordo**
- Visualização dos registros do professor
- Data, atividades, dificuldades e soluções

✅ **Controle de Prazos**
- Visualização de prazos por etapa
- Bloqueio automático após prazo
- Bloqueio manual pelo professor

✅ **Perfil do Aluno**
- Série, turno, escola

### Comportamento Técnico

**Ao entrar no dashboard:**
1. Busca registros existentes:
```sql
SELECT * FROM pre_projeto_textos
WHERE projeto_id = :projeto_id
AND aluno_id = :aluno_id;
```

2. Se faltar algum campo, cria automaticamente:
```sql
INSERT INTO pre_projeto_textos (projeto_id, aluno_id, campo, texto)
VALUES (:projeto_id, :aluno_id, :campo, '');
```

3. Ao editar, salva com autosave:
```sql
UPDATE pre_projeto_textos
SET texto = :texto, ultima_atualizacao = NOW()
WHERE projeto_id = :projeto_id
AND aluno_id = :aluno_id
AND campo = :campo;
```

4. Cálculo de progresso:
```sql
SELECT COUNT(*) FROM pre_projeto_textos
WHERE projeto_id = :projeto_id
AND aluno_id = :aluno_id
AND texto <> '';
```

---

## 👨‍🏫 Dashboard do Professor

### Funcionalidades Implementadas

✅ **Visão Geral**
- Cards de estatísticas (projetos, alunos, progresso)
- Projetos recentes

✅ **Gerenciamento de Projetos**
- Criar novo projeto
- Visualizar todos os projetos
- Excluir projeto
- Filtrar por escola, curso, turma

✅ **Cadastro de Alunos**
- Convidar até 5 alunos por projeto
- Gerar link de convite
- Visualizar alunos vinculados

✅ **Controle de Etapas**
- Liberar/bloquear etapas individualmente
- Visualização de status de cada etapa

✅ **Lançamento de Notas**
- Selecionar aluno
- Lançar 4 notas por unidade (1, 2, 3)
- Lançar nota de recuperação
- Média calculada automaticamente

✅ **Definição de Prazos**
- Definir data limite para cada etapa
- Bloqueio automático após prazo
- Bloqueio manual

✅ **Roteiro de Bordo**
- Registrar atividades realizadas
- Documentar dificuldades
- Propor soluções

### Funcionalidades Pendentes

⏳ **Visualização de Textos dos Alunos**
- Ver textos de cada etapa por aluno
- Adicionar comentários nas etapas

⏳ **Exportação para Word**
- Gerar documento final em DOCX
- Formatação ABNT automática

---

## 🎨 Paleta de Cores

```css
--color-blue: #5DADE2    /* Azul suave */
--color-green: #58D68D   /* Verde menta */
--color-orange: #F5B041  /* Laranja suave */
--color-purple: #AF7AC5  /* Roxo claro */
--color-red: #EC7063     /* Vermelho suave */
--color-gray: #F4F6F7    /* Cinza claro */
--color-white: #FFFFFF   /* Branco */
--color-dark: #2C3E50    /* Texto escuro */
```

---

## 📝 Regras Pedagógicas

1. **Aluno só edita etapas liberadas**
   - Professor controla quais etapas estão disponíveis

2. **Etapas bloqueiam por prazo**
   - Após data limite, etapa bloqueia automaticamente

3. **Professor pode desbloquear**
   - Controle manual de bloqueio/desbloqueio

4. **Avaliação por Unidades**
   - Sistema de 3 unidades com 4 notas cada
   - Recuperação substitui média se maior

5. **Progresso visível para ambos**
   - Aluno vê seu progresso
   - Professor vê progresso de todos

---

## 🔧 Arquivos Importantes

- `src/pages/DashboardAluno.tsx` - Dashboard do aluno
- `src/pages/DashboardProfessor.tsx` - Dashboard do professor
- `src/pages/Login.tsx` - Tela de login
- `src/contexts/AuthContext.tsx` - Contexto de autenticação
- `src/lib/supabase.ts` - Cliente Supabase
- `src/index.css` - Estilos globais
- `supabase_migrations_completo.sql` - Migration completa

---

## 🐛 Troubleshooting

### Erro: "relation does not exist"
Execute a migration SQL no Supabase SQL Editor.

### Erro: "RLS policy violation"
Verifique se as policies foram criadas corretamente.

### Autosave não funciona
Verifique a conexão com Supabase e as permissões RLS.

### Notas não calculam média
Verifique se o trigger `trigger_atualizar_media` foi criado.

---

## 📚 Próximos Passos

1. ✅ Executar migration SQL
2. ✅ Testar login de professor e aluno
3. ✅ Criar projeto e cadastrar alunos
4. ✅ Liberar etapas e testar edição
5. ✅ Lançar notas e verificar cálculo de média
6. ⏳ Implementar visualização de textos pelo professor
7. ⏳ Implementar sistema de comentários
8. ⏳ Implementar exportação para Word

---

**Desenvolvido com ❤️ para educação científica**
