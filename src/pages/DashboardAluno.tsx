import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import ProjectCard from '../components/ProjectCard'
import EditorModal from '../components/EditorModal'
import { motion } from 'framer-motion'
import {
    LogOut, BookOpen, Calculator, GraduationCap,
    Settings, Folder, Bell, User, TrendingUp, School, Award, Target,
    Calendar, FileText, Clock, CheckCircle, BarChart3, ChevronRight
} from 'lucide-react'
import ThemeToggle from '../components/ThemeToggle'

const ETAPAS = [
    { id: 'titulo', label: 'Capa / Título Provisório' },
    { id: 'introducao', label: 'Introdução' },
    { id: 'problema', label: 'Problema de Pesquisa' },
    { id: 'objetivos', label: 'Objetivos' },
    { id: 'justificativa', label: 'Justificativa' },
    { id: 'metodologia', label: 'Metodologia' },
    { id: 'revisao', label: 'Referencial Teórico' },
    { id: 'cronograma', label: 'Cronograma' },
    { id: 'orcamento', label: 'Orçamento' },
    { id: 'resultados', label: 'Resultados Esperados' },
    { id: 'referencias', label: 'Referências' },
    { id: 'anexos', label: 'Anexos' }
]

export default function DashboardAluno() {
    const { user, userData, signOut } = useAuth()
    const [project, setProject] = useState<any>(null)
    const [alunoData, setAlunoData] = useState<any>(null)
    const [data, setData] = useState<Record<string, any>>({})
    const [prazos, setPrazos] = useState<Record<string, any>>({})
    const [liberacoes, setLiberacoes] = useState<Record<string, boolean>>({})
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [activeSection, setActiveSection] = useState<any>(null)
    const [activeTab, setActiveTab] = useState<'projeto' | 'boletim' | 'roteiro' | 'perfil'>('projeto')
    const [notas, setNotas] = useState<any[]>([])
    const [roteiro, setRoteiro] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (user) fetchProjectData()
    }, [user])

    const fetchProjectData = async () => {
        setLoading(true)
        const { data: al } = await supabase
            .from('alunos')
            .select('*, projetos(*)')
            .eq('usuario_id', user?.id)
            .single()

        if (al) {
            setAlunoData(al)
            setProject(al.projetos)

            const { data: texts } = await supabase.from('pre_projeto_textos').select('*').eq('projeto_id', al.projeto_id)
            const map: any = {}
            texts?.forEach(t => map[t.campo] = t)
            setData(map)

            const { data: prazosData } = await supabase.from('prazos_etapas').select('*').eq('projeto_id', al.projeto_id)
            const prazosMap: any = {}
            prazosData?.forEach(p => prazosMap[p.etapa] = p)
            setPrazos(prazosMap)

            const { data: libData } = await supabase.from('liberacao_etapas').select('*').eq('projeto_id', al.projeto_id)
            const libMap: any = {}
            libData?.forEach(l => libMap[l.etapa] = l.liberada)
            setLiberacoes(libMap)

            const { data: notasData } = await supabase.from('notas_alunos').select('*').eq('aluno_id', al.id).order('unidade')
            setNotas(notasData || [])

            const { data: roteiroData } = await supabase.from('roteiro_bordo').select('*').eq('projeto_id', al.projeto_id).order('data', { ascending: false })
            setRoteiro(roteiroData || [])
        }
        setLoading(false)
    }

    const calculateProgress = () => {
        const saved = Object.values(data).filter(d => d.texto?.trim().length > 0).length
        return Math.round((saved / ETAPAS.length) * 100)
    }

    const isEtapaBloqueada = (etapaId: string) => {
        const prazo = prazos[etapaId]
        if (!prazo) return false
        if (prazo.bloqueado) return true
        if (prazo.data_limite && new Date(prazo.data_limite) < new Date()) return true
        return false
    }

    const isEtapaLiberada = (etapaId: string) => {
        return liberacoes[etapaId] === true
    }

    const getEtapaStatus = (etapaId: string) => {
        if (isEtapaBloqueada(etapaId)) return 'locked'
        if (!isEtapaLiberada(etapaId)) return 'locked'
        if (data[etapaId]?.texto?.trim()) return 'saved'
        return 'empty'
    }

    if (!project && !loading) return (
        <div className="auth-page-new">
            <div className="auth-card-new" style={{ maxWidth: '500px' }}>
                <div className="auth-icon-new"><BookOpen size={48} /></div>
                <h1 className="auth-title-new">Aguardando Vínculo</h1>
                <p className="auth-subtitle-new">
                    Seu professor ainda não vinculou seu usuário a um projeto científico. Entre em contato com seu orientador.
                </p>
                <button onClick={signOut} className="btn-auth-submit"><LogOut size={20} /> Sair do Sistema</button>
            </div>
        </div>
    )

    return (
        <div className="app-layout">
            <aside className="sidebar-premium">
                <div className="logo-section">
                    <GraduationCap size={32} color="var(--color-blue-primary)" />
                    <span className="logo-text">ProjectMind</span>
                </div>
                <nav className="nav-menu">
                    <button onClick={() => setActiveTab('projeto')} className={`nav-link ${activeTab === 'projeto' ? 'active' : ''}`} style={{ border: 'none', background: 'transparent', width: '100%', cursor: 'pointer' }}>
                        <Folder size={20} /> Meu Projeto
                    </button>
                    <button onClick={() => setActiveTab('boletim')} className={`nav-link ${activeTab === 'boletim' ? 'active' : ''}`} style={{ border: 'none', background: 'transparent', width: '100%', cursor: 'pointer' }}>
                        <Calculator size={20} /> Boletim Científico
                    </button>
                    <button onClick={() => setActiveTab('roteiro')} className={`nav-link ${activeTab === 'roteiro' ? 'active' : ''}`} style={{ border: 'none', background: 'transparent', width: '100%', cursor: 'pointer' }}>
                        <FileText size={20} /> Roteiro de Bordo
                    </button>
                    <button onClick={() => setActiveTab('perfil')} className={`nav-link ${activeTab === 'perfil' ? 'active' : ''}`} style={{ border: 'none', background: 'transparent', width: '100%', cursor: 'pointer' }}>
                        <Settings size={20} /> Meu Perfil
                    </button>
                </nav>
                <div className="sidebar-footer">
                    <div className="user-info-small">
                        <p className="user-name">{userData?.nome}</p>
                        <p className="user-org">{userData?.escola}</p>
                    </div>
                    <button onClick={signOut} className="nav-link" style={{ border: 'none', background: 'transparent', width: '100%', cursor: 'pointer', color: '#EC7063' }}>
                        <LogOut size={20} /> Sair
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <header className="top-bar">
                    <div className="breadcrumb-section">
                        <h1>PAINEL DO ALUNO</h1>
                        <p className="subtitle">{project?.titulo_provisorio || 'Desenvolvimento Científico'}</p>
                    </div>
                    <div className="top-actions">
                        <div className="stat-card-premium" style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ textAlign: 'right' }}>
                                <p className="label" style={{ fontSize: '9px' }}>PROGRESSO GERAL</p>
                                <p className="value" style={{ fontSize: '24px', margin: 0 }}>{calculateProgress()}%</p>
                            </div>
                            <div style={{ width: '80px', height: '6px', background: '#F4F7FB', borderRadius: '10px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', background: 'var(--color-blue-primary)', width: `${calculateProgress()}%` }} />
                            </div>
                        </div>
                        <ThemeToggle />
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    {activeTab === 'projeto' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                            <div className="projects-grid">
                                {ETAPAS.map((etapa) => (
                                    <ProjectCard
                                        key={etapa.id}
                                        title={etapa.label}
                                        status={getEtapaStatus(etapa.id)}
                                        lastUpdate={data[etapa.id]?.ultima_atualizacao ? new Date(data[etapa.id].ultima_atualizacao).toLocaleDateString() : undefined}
                                        onClick={() => {
                                            if (getEtapaStatus(etapa.id) !== 'locked') {
                                                setActiveSection(etapa);
                                                setIsModalOpen(true);
                                            }
                                        }}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'boletim' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="projects-grid">
                            {notas.map((nota) => (
                                <div key={nota.id} className="stat-card-premium">
                                    <p className="label">UNIDADE {nota.unidade}</p>
                                    <p className="value" style={{ color: nota.media >= 7 ? '#27AE60' : '#E67E22' }}>{nota.media?.toFixed(1)}</p>
                                    <p className="footer-text">Média Acadêmica</p>
                                </div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            {activeSection && (
                <EditorModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={async (content) => {
                        await supabase.from('pre_projeto_textos').upsert({
                            projeto_id: project.id,
                            campo: activeSection.id,
                            texto: content,
                            ultima_atualizacao: new Date().toISOString(),
                            aluno_id: alunoData.id
                        }, { onConflict: 'projeto_id,campo' })
                        fetchProjectData()
                    }}
                    title={activeSection.label}
                    initialContent={data[activeSection.id]?.texto || ''}
                    projetoId={project.id}
                    etapaId={activeSection.id}
                />
            )}
        </div>
    )
}
