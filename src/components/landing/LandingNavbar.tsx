'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { GraduationCap } from 'lucide-react'

export function LandingNavbar() {
    return (
        <motion.nav 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-md border-b border-border/40"
        >
            <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
                    <GraduationCap className="w-6 h-6" />
                </div>
                <span className="text-xl font-bold tracking-tight">StudyCoach</span>
            </div>

            <div className="hidden md:flex items-center gap-8">
                <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Features</Link>
                <Link href="#demo" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Demo</Link>
                <Link href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">How it Works</Link>
                <Link href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
            </div>

            <div className="flex items-center gap-3">
                <Link href="/login">
                    <Button variant="ghost" className="hidden sm:inline-flex">로그인</Button>
                </Link>
                <Link href="/register">
                    <Button className="rounded-full px-6 bg-primary hover:bg-primary/90">무료로 시작하기</Button>
                </Link>
            </div>
        </motion.nav>
    )
}
