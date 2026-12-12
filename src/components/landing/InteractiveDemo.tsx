'use client'

import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, Target, UserCheck } from 'lucide-react'

export function InteractiveDemo() {
    const videoRef = useRef<HTMLVideoElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const video = videoRef.current
        const container = containerRef.current
        if (!video || !container) return

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        video.play().catch(() => {})
                    } else {
                        video.pause()
                    }
                })
            },
            { threshold: 0.5 }
        )

        observer.observe(container)

        return () => observer.disconnect()
    }, [])

    return (
        <section id="demo" className="py-24 bg-secondary/30">
            <div className="container px-6">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary mb-6"
                    >
                        <span className="text-sm font-semibold">45초 만에 보는 StudyCoach</span>
                    </motion.div>
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">StudyCoach가 만드는 변화</h2>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        AI 기반 학습 관리 플랫폼의 핵심 기능을 영상으로 확인해보세요.
                    </p>
                </div>

                {/* Video Player - 자동 재생, 루프, 무음 */}
                <motion.div
                    ref={containerRef}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="relative max-w-5xl mx-auto aspect-video bg-slate-900 rounded-2xl overflow-hidden shadow-2xl shadow-primary/10"
                >
                    <video
                        ref={videoRef}
                        className="w-full h-full object-cover"
                        muted
                        loop
                        playsInline
                        preload="auto"
                    >
                        <source src="/intro-video.webm" type="video/webm" />
                        <source src="/intro-video.mp4" type="video/mp4" />
                    </video>

                    {/* 하단 그라데이션 오버레이 (미니멀) */}
                    <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                </motion.div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-5xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="p-6"
                    >
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                            <BarChart3 className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold mb-2">실시간 성적 분석</h3>
                        <p className="text-sm text-muted-foreground">개인별 성적 추이를 다각도로 분석하여 강점과 약점을 파악합니다.</p>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="p-6"
                    >
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                            <Target className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold mb-2">목표 달성 트래킹</h3>
                        <p className="text-sm text-muted-foreground">단기 목표부터 장기 목표까지 체계적으로 관리하고 성취도를 시각화합니다.</p>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                        className="p-6"
                    >
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                            <UserCheck className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold mb-2">학생 맞춤형 관리</h3>
                        <p className="text-sm text-muted-foreground">단순 기록을 넘어 학생의 학습 성향에 맞는 피드백을 생성합니다.</p>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
