'use client'

import { motion } from 'framer-motion'
import { Play, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function VideoShowcase() {
    return (
        <section id="how-it-works" className="py-24">
            <div className="container px-6">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    <div className="flex-1 space-y-8">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold mb-6">1분이면 충분한<br />혁신적인 학습 관리 안내</h2>
                            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
                                복잡한 설정 없이 학생 등록부터 AI 분석까지, StudyCoach가 어떻게 선생님의 시간을 아껴드리는지 영상으로 확인해보세요.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {[
                                "간편한 엑셀 업로드로 수백 명 데이터 즉시 동기화",
                                "AI가 생성하는 개인별 성적 분포 리포트",
                                "학부모 공유용 고해상도 차트 생성"
                            ].map((text, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    viewport={{ once: true }}
                                    className="flex items-center gap-3"
                                >
                                    <CheckCircle2 className="text-primary w-5 h-5 flex-shrink-0" />
                                    <span className="font-medium">{text}</span>
                                </motion.div>
                            ))}
                        </div>

                        <Button size="lg" className="rounded-full px-8">더 많은 기능 보기</Button>
                    </div>

                    <div className="flex-1 w-full relative">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.6 }}
                            viewport={{ once: true }}
                            className="aspect-video bg-slate-900 rounded-3xl overflow-hidden shadow-2xl relative group cursor-pointer"
                        >
                            {/* Fake Video Thumbnail / Placehold for actual video */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent" />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    className="w-20 h-20 bg-white/20 backdrop-blur-md border border-white/30 rounded-full flex items-center justify-center shadow-2xl group-hover:bg-primary transition-colors"
                                >
                                    <Play className="w-8 h-8 fill-white ml-1 text-white" />
                                </motion.div>
                            </div>

                            {/* Floating labels */}
                            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between pointer-events-none">
                                <div className="px-3 py-1 bg-black/40 backdrop-blur-sm rounded-lg text-[10px] text-white/80 font-mono">
                                    01:24 / PREVIEW
                                </div>
                                <div className="flex -space-x-2">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-700 overflow-hidden">
                                            <div className="w-full h-full bg-primary/20 flex items-center justify-center text-[10px]">👤</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                        {/* Decorative glow */}
                        <div className="absolute -inset-4 bg-primary/20 blur-3xl rounded-full z-[-1]" />
                    </div>
                </div>
            </div>
        </section>
    )
}
