'use client'

import Link from 'next/link'
import { GraduationCap, Github, Twitter, Instagram } from 'lucide-react'

export function LandingFooter() {
    return (
        <footer className="py-12 border-t border-border/40 bg-secondary/10">
            <div className="container px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1 md:col-span-2 space-y-4">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
                                <GraduationCap className="w-5 h-5" />
                            </div>
                            <span className="text-xl font-bold tracking-tight">StudyCoach</span>
                        </div>
                        <p className="text-muted-foreground text-sm max-w-sm">
                            StudyCoach는 교육의 본질에 집중합니다.
                            데이터 분석을 통해 선생님들의 행정 부담을 줄이고 학생들의 성장을 돕는 도구를 만듭니다.
                        </p>
                        <div className="flex items-center gap-4 pt-2">
                            <Link href="#" className="text-muted-foreground hover:text-primary transition-colors"><Twitter className="w-5 h-5" /></Link>
                            <Link href="#" className="text-muted-foreground hover:text-primary transition-colors"><Github className="w-5 h-5" /></Link>
                            <Link href="#" className="text-muted-foreground hover:text-primary transition-colors"><Instagram className="w-5 h-5" /></Link>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold mb-4 text-sm">Product</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li><Link href="#" className="hover:text-primary transition-colors">Features</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Pricing</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">API Docs</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-bold mb-4 text-sm">Support</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li><Link href="#" className="hover:text-primary transition-colors">Help Center</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 border-t border-border/40 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-muted-foreground">
                        © 2024 StudyCoach. All rights reserved.
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Made with ❤️ for Educators
                    </p>
                </div>
            </div>
        </footer>
    )
}
