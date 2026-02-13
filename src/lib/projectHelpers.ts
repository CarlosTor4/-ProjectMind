// Funções auxiliares para gerenciamento de projetos no dashboard do professor

export const saveNotas = async (supabase: any, alunoId: string, unidade: number, notasData: any) => {
    const { error } = await supabase.from('notas_alunos').upsert({
        aluno_id: alunoId,
        unidade,
        ...notasData
    }, { onConflict: 'aluno_id,unidade' })

    if (error) throw error
    return true
}

export const savePrazo = async (supabase: any, projetoId: string, etapa: string, dataLimite: string) => {
    const { error } = await supabase.from('prazos_etapas').upsert({
        projeto_id: projetoId,
        etapa,
        data_limite: dataLimite,
        bloqueado: false
    }, { onConflict: 'projeto_id,etapa' })

    if (error) throw error
    return true
}

export const saveRoteiro = async (supabase: any, projetoId: string, professorId: string, roteiroData: any) => {
    const { error } = await supabase.from('roteiro_bordo').insert({
        projeto_id: projetoId,
        professor_id: professorId,
        ...roteiroData
    })

    if (error) throw error
    return true
}

export const fetchAlunoNotas = async (supabase: any, alunoId: string) => {
    const { data, error } = await supabase
        .from('notas_alunos')
        .select('*')
        .eq('aluno_id', alunoId)
        .order('unidade')

    if (error) throw error
    return data || []
}

export const fetchProjectPrazos = async (supabase: any, projetoId: string) => {
    const { data, error } = await supabase
        .from('prazos_etapas')
        .select('*')
        .eq('projeto_id', projetoId)

    if (error) throw error

    const map: any = {}
    data?.forEach((p: any) => map[p.etapa] = p)
    return map
}

export const fetchProjectRoteiro = async (supabase: any, projetoId: string) => {
    const { data, error } = await supabase
        .from('roteiro_bordo')
        .select('*')
        .eq('projeto_id', projetoId)
        .order('data', { ascending: false })

    if (error) throw error
    return data || []
}
