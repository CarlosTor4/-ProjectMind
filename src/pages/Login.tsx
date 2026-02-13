import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Loader2, GraduationCap, User, Mail, Lock, CheckCircle2, ArrowRight
} from 'lucide-react'

export default function Login() {
    const [isLogin, setIsLogin] = useState(true)
    const [perfil, setPerfil] = useState<'aluno' | 'professor'>('aluno')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [nome, setNome] = useState('')
    const [escola, setEscola] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const navigate = useNavigate()

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            if (isLogin) {
                const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
                if (signInError) throw signInError
                navigate('/')
            } else {
                const { data, error: signUpError } = await supabase.auth.signUp({
                    email,
                    password,
                    options: { data: { full_name: nome, escola, perfil } }
                })
                if (signUpError) throw signUpError

                if (data.user) {
                    await supabase.from('usuarios').upsert({
                        id: data.user.id,
                        email,
                        nome,
                        escola,
                        perfil
                    })
                }
                alert('Conta criada com sucesso! Verifique seu e-mail se necessário.')
                setIsLogin(true)
            }
        } catch (err: any) {
            setError(err.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos' : err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page-new">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="auth-card-new"
            >
                <div className="auth-icon-new">
                    <GraduationCap size={40} />
                </div>

                <h1 className="auth-title-new">ProjectMind</h1>
                <p className="auth-subtitle-new">
                    {isLogin ? 'Bem-vindo de volta ao seu portal de orientação' : 'Crie sua conta e comece sua jornada científica'}
                </p>

                <form onSubmit={handleAuth}>
                    <AnimatePresence mode="wait">
                        {!isLogin && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                <div className="input-container-new">
                                    <label className="input-label-new">Perfil de Usuário</label>
                                    <select className="input-field-new" style={{ paddingLeft: '16px' }} value={perfil} onChange={e => setPerfil(e.target.value as any)}>
                                        <option value="aluno">Sou Aluno</option>
                                        <option value="professor">Sou Orientador (Professor)</option>
                                    </select>
                                </div>
                                <div className="input-container-new">
                                    <label className="input-label-new">Nome Completo</label>
                                    <User className="input-icon-new" size={18} />
                                    <input className="input-field-new" placeholder="Seu nome" value={nome} onChange={e => setNome(e.target.value)} required />
                                </div>
                                <div className="input-container-new">
                                    <label className="input-label-new">Escola / Instituição</label>
                                    <input className="input-field-new" style={{ paddingLeft: '16px' }} placeholder="Nome da instituição" value={escola} onChange={e => setEscola(e.target.value)} required />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="input-container-new">
                        <label className="input-label-new">E-mail de Acesso</label>
                        <Mail className="input-icon-new" size={18} />
                        <input className="input-field-new" type="email" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>

                    <div className="input-container-new">
                        <label className="input-label-new">Sua Senha</label>
                        <Lock className="input-icon-new" size={18} />
                        <input className="input-field-new" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
                    </div>

                    {error && <div className="badge-error">{error}</div>}

                    <button type="submit" className="btn-auth-submit" disabled={loading}>
                        {loading ? <Loader2 className="animate-spin" size={20} /> : (
                            <>
                                <span>{isLogin ? 'Acessar Painel' : 'Criar minha Conta'}</span>
                                <ArrowRight size={20} />
                            </>
                        )}
                    </button>
                </form>

                <div style={{ marginTop: '32px' }}>
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        style={{ background: 'none', border: 'none', color: '#7F8C8D', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                    >
                        {isLogin ? 'Não tem uma conta? Registre-se agora' : 'Já tem acesso? Faça login aqui'}
                    </button>
                </div>
            </motion.div>
        </div>
    )
}
