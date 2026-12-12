'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ChevronLeft, ChevronRight, Upload, Edit, Palette, Eye } from 'lucide-react'
import { useWorkbookWizard } from '../hooks/use-workbook-wizard'
import { StepUpload } from './step-upload'
import { StepReview } from './step-review'
import { StepDesign } from './step-design'
import { StepPreview } from './step-preview'

const STEPS = [
  { label: '업로드', icon: Upload },
  { label: '확인/편집', icon: Edit },
  { label: '디자인', icon: Palette },
  { label: '미리보기', icon: Eye },
] as const

export function WorkbookWizard() {
  const { currentStep, setStep, problems, isProcessing } = useWorkbookWizard()

  const canGoNext = () => {
    switch (currentStep) {
      case 0:
        return problems.length > 0
      case 1:
        return problems.length > 0
      case 2:
        return true
      default:
        return false
    }
  }

  const handleNext = () => {
    if (currentStep < STEPS.length - 1 && canGoNext()) {
      setStep(currentStep + 1)
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setStep(currentStep - 1)
    }
  }

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <StepUpload />
      case 1:
        return <StepReview />
      case 2:
        return <StepDesign />
      case 3:
        return <StepPreview />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center justify-center">
        {STEPS.map((step, index) => {
          const Icon = step.icon
          const isActive = index === currentStep
          const isCompleted = index < currentStep

          return (
            <div key={step.label} className="flex items-center">
              <button
                onClick={() => {
                  if (index < currentStep) setStep(index)
                }}
                disabled={index > currentStep}
                className="flex flex-col items-center gap-1.5 group"
              >
                <div
                  className={`
                    flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300
                    ${
                      isActive
                        ? 'border-primary bg-primary text-primary-foreground scale-110'
                        : isCompleted
                          ? 'border-primary bg-primary/10 text-primary cursor-pointer group-hover:bg-primary/20'
                          : 'border-muted-foreground/30 text-muted-foreground/50'
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span
                  className={`text-xs font-medium transition-colors ${
                    isActive
                      ? 'text-primary'
                      : isCompleted
                        ? 'text-primary/80'
                        : 'text-muted-foreground/50'
                  }`}
                >
                  {step.label}
                </span>
              </button>

              {index < STEPS.length - 1 && (
                <div
                  className={`w-12 sm:w-20 h-0.5 mx-2 mb-5 transition-colors duration-300 ${
                    index < currentStep ? 'bg-primary' : 'bg-muted-foreground/20'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Step Content */}
      <Card>
        <CardContent className="pt-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrev}
          disabled={currentStep === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          이전
        </Button>

        {currentStep < STEPS.length - 1 && (
          <Button
            onClick={handleNext}
            disabled={!canGoNext() || isProcessing}
          >
            다음
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        )}
      </div>
    </div>
  )
}
