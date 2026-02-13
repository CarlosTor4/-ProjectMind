import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { motion } from 'framer-motion'
import { X, Send, BookOpen, MessageSquare, Clock, CheckCircle, Search, Save } from 'lucide-react'

interface EditorModalProps {
    isOpen: boolean
    onClose: () => void
    onSave: (content: string) => void
    title: string
    initialContent: string
    projetoId: string
    etapaId: string
}

export default function EditorModal({ isOpen, onClose, onSave, title, initialContent, projetoId, etapaId }: EditorModalProps) {
    const [content, setContent] = useState(initialContent)
    const [comments, setComments] = useState<any[]>([])
    const [newComment, setNewComment] = useState('')
    const [loading, setLoading] = useState(false)
    const [perfil, setPerfil] = useState<string | null>(null)

    useEffect(() => {
        if (isOpen) {
            setContent(initialContent)
            loadComments()
            checkUserRole()
        }
    }, [isOpen, initialContent, etapaId])

    const checkUserRole = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
            const { data } = await supabase.from('usuarios').select('perfil').eq('id', user.id).single()
            setPerfil(data?.perfil)
        }
    }

    const loadComments = async () => {
        const { data } = await supabase
            .from('comentarios_etapas')
            .select('*')
            .eq('projeto_id', projetoId)
            .eq('etapa', etapaId)
            .order('created_at', { ascending: false })
        setComments(data || [])
    }

    const handleAddComment = async () => {
        if (!newComment.trim()) return
        const { data: { user } } = await supabase.auth.getUser()

        const { error } = await supabase
            .from('comentarios_etapas')
            .insert({
                projeto_id: projetoId,
                etapa: etapaId,
                professor_id: user?.id,
                comentario: newComment
            })

        if (!error) {
            setNewComment('')
            loadComments()
        }
    }

    const handleSave = async () => {
        setLoading(true)
        try {
            await onSave(content)
            onClose()
        } finally {
            setLoading(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-white w-full max-w-6xl h-[85vh] rounded-[32px] overflow-hidden flex flex-col shadow-2xl border border-slate-100"
            >
                {/* Header do Modal */}
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-brand-primary/10 text-brand-primary rounded-2xl">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 tracking-tight font-display">{title}</h2>
                            <p className="label-caps !text-[9px] mt-1">Editor de Conteúdo Científico</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="btn-icon !w-12 !h-12 !rounded-2xl">
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    {/* Área do Editor (Principal) */}
                    <div className="flex-1 flex flex-col p-10 bg-white overflow-y-auto">
                        <div className="flex items-center gap-2 mb-6 text-brand-primary font-bold text-xs uppercase tracking-widest">
                            <Search size={14} /> Manuscrito Original
                        </div>
                        <textarea
                            className="flex-1 w-full bg-slate-50 border border-slate-100 rounded-[24px] p-8 focus:bg-white focus:border-brand-primary/30 outline-none resize-none text-slate-700 leading-relaxed font-sans text-lg transition-all shadow-inner"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Descreva aqui o conteúdo desta etapa seguindo as orientações do seu orientador..."
                        />
                        <div className="mt-8 flex justify-end">
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="btn-primary min-w-[200px] justify-center py-5 shadow-premium"
                            >
                                {loading ? 'Sinalizando Servidor...' : <><Save size={20} /> Salvar Alterações</>}
                            </button>
                        </div>
                    </div>

                    {/* Barra Lateral de Orientação (Comentários) */}
                    <div className="w-96 bg-slate-50/50 border-l border-slate-100 flex flex-col p-10">
                        <div className="flex items-center gap-2 mb-8 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                            <MessageSquare size={16} /> Central de Feedbacks
                        </div>

                        {/* Se o usuário for professor, ele pode adicionar comentários aqui também */}
                        {perfil === 'professor' && (
                            <div className="mb-10 space-y-4">
                                <textarea
                                    className="input-brand min-h-[120px] bg-white border-slate-200"
                                    placeholder="Escrever observação técnica..."
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                />
                                <button
                                    onClick={handleAddComment}
                                    className="w-full btn-primary justify-center gap-2"
                                >
                                    <Send size={14} /> Enviar Orientação
                                </button>
                            </div>
                        )}

                        <div className="flex-1 space-y-5 overflow-y-auto pr-2 custom-scrollbar">
                            {comments.map((comment) => (
                                <motion.div
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    key={comment.id}
                                    className="bg-white p-6 rounded-[20px] border border-slate-200 shadow-sm relative group"
                                >
                                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase mb-4">
                                        <Clock size={12} /> {new Date(comment.created_at).toLocaleDateString()}
                                    </div>
                                    <p className="text-sm text-slate-600 leading-relaxed font-medium">
                                        "{comment.comentario}"
                                    </p>
                                    <div className="absolute top-4 right-4 text-emerald-500 opacity-20">
                                        <CheckCircle size={16} />
                                    </div>
                                </motion.div>
                            ))}
                            {comments.length === 0 && (
                                <div className="text-center py-20 opacity-30">
                                    <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <MessageSquare size={20} />
                                    </div>
                                    <p className="label-caps !text-[9px]">Sem orientações</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
