import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import {
    LayoutDashboard, FolderOpen, Users, BarChart3, Settings,
    Plus, LogOut, GraduationCap,
    Trash2, UserCircle, FileDown
} from 'lucide-react'

// Definição das etapas para exportação
const ETAPAS = [
    { id: 'titulo', label: 'Capa / Título' },
    { id: 'introducao', label: 'Introdução' },
    { id: 'problema', label: 'Problema' },
    { id: 'objetivos', label: 'Objetivos' },
    { id: 'justificativa', label: 'Justificativa' },
    { id: 'metodologia', label: 'Metodologia' },
    { id: 'revisao', label: 'Referencial Teórico' },
    { id: 'cronograma', label: 'Cronograma' },
    { id: 'referencias', label: 'Referências' }
]

export default function DashboardProfessor() {
    const { user, userData, signOut } = useAuth()
    const [projetos, setProjetos] = useState<any[]>([])
    const [allStudents, setAllStudents] = useState<any[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (user) {
            loadDashboardData()
        }
    }, [user])

    const loadDashboardData = async () => {
        setLoading(true)
        setError(null)
        try {
            await Promise.allSettled([
                fetchProjetos(),
                fetchAllStudents()
            ])
        } catch (err: any) {
            // This catch block might not be reached due to allSettled, 
            // but keeping it for safety if synchronous errors occur.
            console.error("Critical error:", err)
            setError(err.message || "Erro desconhecido")
        } finally {
            setLoading(false)
        }
    }

    const fetchAllStudents = async () => {
        // Professores normalmente não têm permissão para listar todos os usuários ('auth.uid() = id' policy)
        // Então buscaremos apenas na tabela de alunos se possível, ou ignoramos erro de RLS.
        const { data, error } = await supabase.from('usuarios').select('*').eq('perfil', 'alunos')

        // Não vamos travar a dashboard se isso falhar
        if (error) {
            console.warn("Aviso ao buscar alunos (provável RLS):", error.message)
        } else {
            setAllStudents(data || [])
        }
    }

    const fetchProjetos = async () => {
        try {
            console.log("Buscando projetos para professor:", user?.id)

            // Query principal
            // Removido temporariamente o join profundo se estiver causando erro, 
            // mas mantendo estrutura para tentar entender o erro.
            let { data, error } = await supabase
                .from('projetos')
                .select('*, alunos(*)')
                .eq('professor_id', user?.id)

            if (error) {
                // Tentativa de fallback sem o join se o erro for relacionado a isso
                console.error("Erro no join com alunos, tentando sem...", error)
                if (error.message.includes("alunos") || error.code === 'PGRST200') {
                    const backup = await supabase
                        .from('projetos')
                        .select('*')
                        .eq('professor_id', user?.id)
                    data = backup.data
                    if (backup.error) throw backup.error
                } else {
                    throw error
                }
            }

            // Fallback para projetos gerais se não achar específicos (lógica original)
            if (!data || data.length === 0) {
                // CUIDADO: Isso pode trazer projetos de OUTROS se não tiver RLS
                // Mas mantendo lógica original solicitada
                console.log("Nenhum projeto encontrado, buscando gerais...")
                const { data: altData, error: altError } = await supabase
                    .from('projetos')
                    .select('*, alunos(*)')

                if (altError) console.warn("Erro ao buscar gerais:", altError)
                data = altData || []
            }

            setProjetos(data || [])
        } catch (err: any) {
            console.error("Erro fatal ao carregar projetos:", err)
            // Exibe o erro na UI
            setError(`Erro ao buscar projetos: ${err.message || JSON.stringify(err)}`)
        }
    }

    const exportToWord = async (projeto: any) => {
        try {
            const { data: textos } = await supabase
                .from('pre_projeto_textos')
                .select('*')
                .eq('projeto_id', projeto.id)

            let content = `<html><body><h1>${projeto.titulo_provisorio}</h1>`
            ETAPAS.forEach(etapa => {
                const txt = textos?.find(t => t.campo === etapa.id)?.texto || 'Pendente.'
                content += `<h2>${etapa.label}</h2><p>${txt}</p>`
            })
            content += `</body></html>`

            const blob = new Blob(['\ufeff', content], { type: 'application/msword' })
            const link = document.createElement('a')
            link.href = URL.createObjectURL(blob)
            link.download = `Projeto_${projeto.titulo_provisorio}.doc`
            link.click()
        } catch (err) {
            alert('Erro ao exportar documento.')
        }
    }

    const filteredProjetos = projetos.filter(p =>
        p.titulo_provisorio?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    if (error) {
        return <div className="p-8 text-red-600">Erro: {error}</div>
    }

    return (
        <div className="app-layout">
            <aside className="sidebar-premium">
                <div className="logo-section">
                    <GraduationCap size={32} color="var(--color-blue-primary)" />
                    <span className="logo-text">ProjectMind</span>
                </div>
                <nav className="nav-menu">
                    <a href="#" className="nav-link active"><LayoutDashboard size={20} /> Dashboard</a>
                    <a href="#" className="nav-link"><FolderOpen size={20} /> Meus Projetos</a>
                    <a href="#" className="nav-link"><Users size={20} /> Seus Alunos</a>
                    <a href="#" className="nav-link"><BarChart3 size={20} /> Desempenho</a>
                    <a href="#" className="nav-link"><Settings size={20} /> Ajustes</a>
                </nav>
                <div className="sidebar-footer">
                    <div className="user-info-small">
                        <p className="user-name">{userData?.nome || 'Orientador'}</p>
                        <p className="user-org">{userData?.escola || 'Instituição'}</p>
                    </div>
                    <button onClick={signOut} className="nav-link" style={{ border: 'none', background: 'transparent', width: '100%', cursor: 'pointer' }}>
                        <LogOut size={20} /> Encerrar Sessão
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <header className="top-bar">
                    <div className="breadcrumb-section">
                        <h1>PAINEL DO ORIENTADOR</h1>
                        <p className="subtitle">Gestão Acadêmica</p>
                    </div>
                    <div className="top-actions">
                        <input className="search-input-premium" placeholder="Procurar tema..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                        <button className="btn-primary-premium"><Plus size={20} /> Novo Projeto</button>
                    </div>
                </header>

                <section className="stats-row">
                    <div className="stat-card-premium"><p className="label">TOTAL PROJETOS</p><p className="value">{projetos.length}</p><p className="footer-text">Ativos no sistema</p></div>
                    <div className="stat-card-premium"><p className="label">ALUNOS TOTAIS</p><p className="value">{allStudents.length}</p><p className="footer-text">Base acadêmica</p></div>
                    <div className="stat-card-premium"><p className="label">TAXA ESCRITA</p><p className="value">{projetos.length > 0 ? '64%' : '0%'}</p><p className="footer-text">Média geral</p></div>
                    <div className="stat-card-premium"><p className="label">PRAZOS</p><p className="value">08</p><p className="footer-text">Vencendo hoje</p></div>
                </section>

                <div className="projects-grid">
                    {loading ? (
                        <p className="p-4 text-gray-500">Carregando projetos...</p>
                    ) : (
                        filteredProjetos.map(proj => (
                            <div key={proj.id} className="project-card-advanced">
                                <h3 className="project-title">{proj.titulo_provisorio}</h3>
                                <div className="project-meta"><UserCircle size={16} /> <span>{proj.escola} • {proj.turma}</span></div>
                                <div className="project-actions">
                                    <button className="action-btn-mini"><Users size={16} /></button>
                                    <button className="action-btn-mini" onClick={() => exportToWord(proj)}><FileDown size={16} /></button>
                                    <button className="action-btn-mini"><Trash2 size={16} /></button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>
        </div>
    )
}
