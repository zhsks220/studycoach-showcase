'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'
import Image from 'next/image'

export function LandingHero() {
    return (
        <section className="relative min-h-[90vh] flex flex-col items-center justify-center pt-20 overflow-hidden">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/landing-hero-bg.png"
                    alt="Hero Background"
                    fill
                    className="object-cover opacity-30 dark:opacity-20"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-b from-background via-background/60 to-background" />
            </div>

            <div className="container relative z-10 px-6 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary mb-8"
                >
                    <span className="text-sm font-semibold">AI 기반 스마트 학습 코칭</span>
                    <div className="w-1 h-1 rounded-full bg-primary" />
                    <span className="text-xs">Next Gen Education</span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70"
                >
                    데이터가 알려주는<br />
                    우리 아이의 <span className="text-primary italic">진짜</span> 실력
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
                >
                    StudyCoach는 AI 분석을 통해 학생 개개인의 성적 추이와 목표 달성도를 정교하게 추적합니다.
                    단순한 결과 기록을 넘어 우리 아이에게 딱 맞는 학습 방향을 제시합니다.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                >
                    <Button asChild size="lg" className="h-14 px-8 rounded-full text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground">
                        <Link href="/register">
                            7일 무료 체험하기 <ArrowRight className="ml-2 w-5 h-5" />
                        </Link>
                    </Button>
                </motion.div>
            </div>

            {/* Float Elements */}
            <motion.div
                animate={{
                    y: [0, -20, 0],
                    rotate: [0, 5, 0]
                }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-1/4 right-10 md:right-32 w-24 h-24 bg-primary/10 rounded-3xl blur-2xl z-0"
            />
            <motion.div
                animate={{
                    y: [0, 20, 0],
                    rotate: [0, -5, 0]
                }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-1/4 left-10 md:left-32 w-32 h-32 bg-secondary/20 rounded-[4rem] blur-3xl z-0"
            />
        </section>
    )
}
