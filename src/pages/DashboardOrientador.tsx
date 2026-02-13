import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Users, BookOpen, LogOut, UserPlus, Trash2, Layout, X, Check } from 'lucide-react'

interface Projeto {
    id: string
    titulo: string
    created_at: string
    projeto_alunos?: any[]
}

export default function DashboardOrientador() {
    const { user, signOut } = useAuth()
    const [projetos, setProjetos] = useState<Projeto[]>([])
    const [newTitle, setNewTitle] = useState('')

    // Modal de adicionar aluno
    const [addingToProject, setAddingToProject] = useState<string | null>(null)
    const [studentEmail, setStudentEmail] = useState('')
    const [statusMsg, setStatusMsg] = useState<{ type: 'error' | 'success', text: string } | null>(null)

    useEffect(() => {
        fetchProjetos()
    }, [])

    const fetchProjetos = async () => {
        try {
            const { data, error } = await supabase
                .from('projetos')
                .select(`
                    *,
                    projeto_alunos (
                        id,
                        aluno_id,
                        perfis (email, nome)
                    )
                `)
                .eq('orientador_id', user?.id)

            if (error) throw error
            setProjetos(data || [])
        } catch (err) {
            console.error('Erro:', err)
        }
    }

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newTitle.trim()) return

        const { error } = await supabase
            .from('projetos')
            .insert({ titulo: newTitle, orientador_id: user?.id })

        if (!error) {
            setNewTitle('')
            fetchProjetos()
        }
    }

    const handleAddStudent = async () => {
        setStatusMsg(null)
        if (!studentEmail.trim() || !addingToProject) return

        try {
            // 1. Buscar o perfil do aluno pelo email
            const { data: profile, error: profileError } = await supabase
                .from('perfis')
                .select('id')
                .eq('email', studentEmail.trim().toLowerCase())
                .single()

            if (profileError || !profile) {
                setStatusMsg({ type: 'error', text: 'Aluno não encontrado. Peça para ele se cadastrar primeiro.' })
                return
            }

            // 2. Vincular o aluno ao projeto
            const { error: linkError } = await supabase
                .from('projeto_alunos')
                .insert({
                    projeto_id: addingToProject,
                    aluno_id: profile.id
                })

            if (linkError) {
                if (linkError.code === '23505') {
                    setStatusMsg({ type: 'error', text: 'Este aluno já está vinculado a um projeto.' })
                } else {
                    throw linkError
                }
                return
            }

            setStatusMsg({ type: 'success', text: 'Aluno adicionado com sucesso!' })
            setStudentEmail('')
            fetchProjetos()
            setTimeout(() => setAddingToProject(null), 1500)
        } catch (err) {
            console.error(err)
            setStatusMsg({ type: 'error', text: 'Erro ao vincular aluno.' })
        }
    }

    const removeStudent = async (linkId: string) => {
        if (!confirm('Remover aluno do projeto?')) return
        await supabase.from('projeto_alunos').delete().eq('id', linkId)
        fetchProjetos()
    }

    return (
        <div className="min-h-screen p-6 max-w-7xl mx-auto">
            <header className="flex justify-between items-center mb-12 glass p-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center">
                        <Layout className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Painel do Orientador</h1>
                        <p className="text-slate-400 text-sm">Gerencie seus projetos e orientandos</p>
                    </div>
                </div>

                <button
                    onClick={signOut}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all font-medium"
                >
                    <LogOut className="w-4 h-4" />
                    Sair
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                    <div className="glass p-6 sticky top-6">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <Plus className="w-5 h-5 text-indigo-400" />
                            Novo Projeto
                        </h2>
                        <form onSubmit={handleCreateProject} className="space-y-4">
                            <div>
                                <label className="text-xs uppercase font-bold text-slate-500 tracking-wider">Título do Trabalho</label>
                                <input
                                    type="text"
                                    value={newTitle}
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3 mt-1 outline-none focus:border-indigo-500 transition-all"
                                    placeholder="Ex: Sustentabilidade Urbana..."
                                />
                            </div>
                            <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-500/20 transition-all">
                                Criar Projeto
                            </button>
                        </form>
                    </div>
                </div>

                <div className="md:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-indigo-400" />
                        Projetos Ativos ({projetos.length})
                    </h2>

                    {projetos.map((proj) => (
                        <motion.div
                            key={proj.id}
                            layout
                            className="glass p-6 border-l-4 border-l-indigo-500"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="text-xl font-bold text-white">{proj.titulo}</h3>
                                    <p className="text-slate-500 text-sm italic">ID: {proj.id.slice(0, 8)}...</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2 hover:bg-red-500/10 rounded-lg text-red-400"><Trash2 className="w-5 h-5" /></button>
                                </div>
                            </div>

                            <div className="bg-white/5 rounded-xl p-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                        <Users className="w-4 h-4" /> Alunos Vinculados
                                    </h4>
                                    <button
                                        onClick={() => setAddingToProject(proj.id)}
                                        className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20"
                                    >
                                        <UserPlus className="w-3 h-3" /> Incluir
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    {proj.projeto_alunos?.map((al: any) => (
                                        <div key={al.id} className="flex justify-between items-center text-sm bg-black/20 p-2 rounded-lg border border-white/5 group">
                                            <span className="text-slate-300">{al.perfis.email}</span>
                                            <button
                                                onClick={() => removeStudent(al.id)}
                                                className="text-slate-600 hover:text-red-400 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                    {(!proj.projeto_alunos || proj.projeto_alunos.length === 0) && (
                                        <p className="text-xs text-slate-600 italic">Nenhum aluno neste projeto.</p>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Modal para Adicionar Aluno */}
            <AnimatePresence>
                {addingToProject && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="glass p-8 w-full max-w-md border-indigo-500/30"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold">Vincular Novo Aluno</h3>
                                <button onClick={() => { setAddingToProject(null); setStatusMsg(null); }} className="text-slate-500"><X /></button>
                            </div>

                            <p className="text-sm text-slate-400 mb-4">Digite o e-mail do aluno cadastrado no sistema:</p>
                            <input
                                type="email"
                                value={studentEmail}
                                onChange={(e) => setStudentEmail(e.target.value)}
                                className="w-full bg-black/40 border border-white/10 rounded-xl p-4 mb-4 outline-none focus:border-indigo-500"
                                placeholder="aluno@email.com"
                            />

                            {statusMsg && (
                                <div className={`p-3 rounded-lg mb-4 text-sm flex items-center gap-2 ${statusMsg.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                    {statusMsg.type === 'success' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                                    {statusMsg.text}
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setAddingToProject(null)}
                                    className="flex-1 py-3 rounded-xl border border-white/10 text-slate-400 font-bold"
                                >
                                    Voltar
                                </button>
                                <button
                                    onClick={handleAddStudent}
                                    className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/20"
                                >
                                    Confirmar
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}
