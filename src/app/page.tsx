'use client'

import Link from 'next/link'
import { LandingNavbar } from '@/components/landing/LandingNavbar'
import { LandingHero } from '@/components/landing/LandingHero'
import { InteractiveDemo } from '@/components/landing/InteractiveDemo'
import { LandingFooter } from '@/components/landing/LandingFooter'
import { motion, useScroll, useSpring } from 'framer-motion'

export default function LandingPage() {
    const { scrollYProgress } = useScroll()
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    })

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
            {/* Progress bar */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-primary z-[60] origin-left"
                style={{ scaleX }}
            />

            <LandingNavbar />

            <main>
                <LandingHero />
                <InteractiveDemo />

                {/* Mid-section Callout */}
                <section className="py-20 bg-primary/5">
                    <div className="container px-6 text-center">
                        <h2 className="text-2xl md:text-3xl font-bold mb-4 italic text-primary/80">"교육을 더 가치 있게, 데이터로 더 정교하게"</h2>
                        <p className="text-muted-foreground">StudyCoach와 함께라면 선생님의 하루가 더 여유로워집니다.</p>
                    </div>
                </section>

                {/* FAQ or Bottom CTA */}
                <section className="py-24 bg-primary text-primary-foreground text-center">
                    <div className="container px-6">
                        <h2 className="text-4xl md:text-5xl font-bold mb-8">우리 학원의 AI 코칭,<br />지금 바로 무료로 시작해보세요.</h2>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                            <Link
                                href="/register"
                                className="bg-white text-primary px-10 py-4 rounded-full text-lg font-bold hover:bg-white/90 transition-colors shadow-xl"
                            >
                                7일간 무료 체험하기
                            </Link>
                            <Link
                                href="/register"
                                className="bg-primary-foreground/10 text-white border border-white/20 px-10 py-4 rounded-full text-lg font-bold hover:bg-white/10 transition-colors"
                            >
                                맞춤형 요금제 보기
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <LandingFooter />
        </div>
    )
}
