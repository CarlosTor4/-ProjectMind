import { useState, useEffect } from 'react'
import { Sun, Moon } from 'lucide-react'
import { motion } from 'framer-motion'

export default function ThemeToggle() {
    const [theme, setTheme] = useState<'dark' | 'light'>('light')

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as 'dark' | 'light'
        // Se não houver nada salvo, o padrão agora é light
        const targetTheme = savedTheme || 'light'
        setTheme(targetTheme)
        document.documentElement.setAttribute('data-theme', targetTheme)
    }, [])

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark'
        setTheme(newTheme)
        document.documentElement.setAttribute('data-theme', newTheme)
        localStorage.setItem('theme', newTheme)
    }

    return (
        <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="p-3 glass hover:bg-brand-100/50 text-brand-700 border-brand-300/30 transition-colors"
            title="Alternar Tema"
        >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </motion.button>
    )
}
