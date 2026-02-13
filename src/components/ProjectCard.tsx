import { motion } from 'framer-motion'
import { Clock, ChevronRight, CheckCircle2, Circle, Lock, Edit3, Sparkles } from 'lucide-react'

interface ProjectCardProps {
    title: string
    lastUpdate?: string
    status: 'saved' | 'empty' | 'locked' | 'editing'
    onClick: () => void
}

export default function ProjectCard({ title, lastUpdate, status, onClick }: ProjectCardProps) {
    const getStatusTheme = () => {
        switch (status) {
            case 'saved':
                return {
                    color: '#2E7D32',
                    bg: 'linear-gradient(135deg, #E8F5E9, #C8E6C9)',
                    icon: <CheckCircle2 size={20} />,
                    label: 'Concluído',
                    border: '#A5D6A7'
                }
            case 'editing':
                return {
                    color: '#F57C00',
                    bg: 'linear-gradient(135deg, #FFF8E1, #FFECB3)',
                    icon: <Edit3 size={20} />,
                    label: 'Em Edição',
                    border: '#FFD54F'
                }
            case 'locked':
                return {
                    color: '#D32F2F',
                    bg: 'linear-gradient(135deg, #FFEBEE, #FFCDD2)',
                    icon: <Lock size={20} />,
                    label: 'Bloqueado',
                    border: '#EF9A9A'
                }
            default:
                return {
                    color: 'var(--text-muted)',
                    bg: 'linear-gradient(135deg, var(--bg-secondary), var(--bg-primary))',
                    icon: <Circle size={20} />,
                    label: 'Pendente',
                    border: 'var(--border-medium)'
                }
        }
    }

    const theme = getStatusTheme()

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={status !== 'locked' ? { y: -12, scale: 1.02 } : {}}
            onClick={status !== 'locked' ? onClick : undefined}
            className={`card ${status !== 'locked' ? 'card-hover' : ''} relative overflow-hidden`}
            style={{
                padding: '32px',
                minHeight: '280px',
                display: 'flex',
                flexDirection: 'column',
                cursor: status === 'locked' ? 'not-allowed' : 'pointer',
                opacity: status === 'locked' ? 0.6 : 1,
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF8F3 100%)'
            }}
        >
            {/* Barra superior colorida */}
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '5px',
                    background: theme.bg,
                    borderBottom: `2px solid ${theme.border}`
                }}
            />

            {/* Header do Card */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                <div
                    style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: theme.bg,
                        color: theme.color,
                        border: `2px solid ${theme.border}`,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}
                >
                    {theme.icon}
                </div>

                <span
                    style={{
                        padding: '6px 14px',
                        background: theme.bg,
                        color: theme.color,
                        borderRadius: '20px',
                        fontSize: '10px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        border: `1px solid ${theme.border}`
                    }}
                >
                    {theme.label}
                </span>
            </div>

            {/* Título */}
            <h3
                className="font-display"
                style={{
                    fontSize: '22px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    lineHeight: 1.3,
                    marginBottom: '16px',
                    flex: 1,
                    transition: 'color 0.3s'
                }}
            >
                {title}
            </h3>

            {/* Footer */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '20px',
                borderTop: '1px solid var(--border-light)',
                marginTop: 'auto'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {lastUpdate ? (
                        <>
                            <Clock size={14} style={{ color: 'var(--text-muted)' }} />
                            <span style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                color: 'var(--text-muted)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em'
                            }}>
                                {lastUpdate}
                            </span>
                        </>
                    ) : (
                        <span style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: 'var(--text-light)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            fontStyle: 'italic'
                        }}>
                            Sem registros
                        </span>
                    )}
                </div>

                {status !== 'locked' && (
                    <div
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'linear-gradient(135deg, var(--color-plum), var(--color-mauve))',
                            color: 'white',
                            transition: 'transform 0.3s',
                            boxShadow: '0 4px 12px rgba(107, 91, 115, 0.25)'
                        }}
                    >
                        <ChevronRight size={18} />
                    </div>
                )}
            </div>

            {/* Efeito de brilho no hover */}
            {status !== 'locked' && (
                <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 0.1 }}
                    style={{
                        position: 'absolute',
                        top: '-50%',
                        right: '-50%',
                        width: '200%',
                        height: '200%',
                        background: 'radial-gradient(circle, var(--color-plum) 0%, transparent 70%)',
                        pointerEvents: 'none'
                    }}
                />
            )}
        </motion.div>
    )
}
