import React, { useRef, useState } from 'react'
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Sparkles } from 'lucide-react'
import {
  CRYPTO_QUIZ_QUESTIONS,
  QUIZ_PASS_SCORE,
  QUIZ_REWARD_VC,
} from '../../data/cryptoQuizQuestions'
import { useDogeRush } from '../../context/useDogeRush'
import { VirtualCoinIcon } from '../artwork/HardwareArtwork'
import { triggerHaptic } from '../../services/telegramBridge'

export function CryptoQuiz({ onExit }) {
  const { completeCryptoQuiz } = useDogeRush()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [outcome, setOutcome] = useState(null) // { score, passed, reward }
  const submittedRef = useRef(false)

  const total = CRYPTO_QUIZ_QUESTIONS.length
  const currentQ = CRYPTO_QUIZ_QUESTIONS[currentIndex]
  const currentSelected = selectedAnswers[currentQ.id]
  const hasSelection = typeof currentSelected === 'number'
  const isLast = currentIndex === total - 1
  const progressPct = Math.round(((currentIndex + 1) / total) * 100)

  const handleSelectOption = (optionIdx) => {
    if (outcome) return
    triggerHaptic('light')
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionIdx,
    }))
  }

  const handleNextOrSubmit = () => {
    if (!hasSelection || outcome) return

    if (!isLast) {
      setCurrentIndex((prev) => prev + 1)
      return
    }

    // Final question submitted — require all 10 answered and prevent duplicate submits
    if (submittedRef.current) return
    const allAnswered = CRYPTO_QUIZ_QUESTIONS.every(
      (q) => typeof selectedAnswers[q.id] === 'number'
    )
    if (!allAnswered) return

    submittedRef.current = true
    const score = CRYPTO_QUIZ_QUESTIONS.reduce(
      (sum, q) => sum + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    )

    const res = completeCryptoQuiz(score)
    setOutcome({
      score,
      passed: res.passed,
      reward: res.reward,
    })
  }

  if (outcome) {
    return (
      <div
        data-testid="crypto-quiz-result"
        className="fintech-card animate-modal-pop flex flex-col items-center rounded-[30px] p-6 text-center"
      >
        {outcome.passed ? (
          <>
            <div className="relative mb-4 flex items-center justify-center">
              <div className="animate-pulse-ring absolute h-28 w-28 rounded-full border-2 border-[#14B8A6]/40" />
              <VirtualCoinIcon className="h-24 w-24 drop-shadow-md" />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D1FAE5] px-3.5 py-1 text-[11px] font-black uppercase text-[#059669]">
              <Sparkles className="h-3.5 w-3.5" />
              QUIZ PASSED!
            </span>

            <h2 className="font-game mt-3 text-2xl font-black text-[#181433]">
              {outcome.score} / {total} Correct
            </h2>

            <p
              data-testid="quiz-reward-earned"
              className="mt-1.5 text-lg font-black text-[#059669]"
            >
              +{outcome.reward.toLocaleString('en-US')} VC Earned!
            </p>

            <p className="mt-1 text-xs font-bold text-[#68628A]">
              Added to your Virtual Coin balance for rig upgrades.
            </p>
          </>
        ) : (
          <>
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
              <XCircle className="h-11 w-11" />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEE2E2] px-3.5 py-1 text-[11px] font-black uppercase text-[#DC2626]">
              <RotateCcw className="h-3.5 w-3.5" />
              SO CLOSE!
            </span>

            <h2 className="font-game mt-3 text-2xl font-black text-[#181433]">
              {outcome.score} / {total} Correct
            </h2>

            <p
              data-testid="quiz-reward-earned"
              className="mt-1 text-sm font-black text-[#68628A]"
            >
              0 VC Earned
            </p>

            <p className="mt-2 max-w-[260px] text-xs font-bold leading-relaxed text-[#68628A]">
              Score at least {QUIZ_PASS_SCORE}/{total} to earn{' '}
              {QUIZ_REWARD_VC.toLocaleString('en-US')} VC. You can try again in 24 hours!
            </p>
          </>
        )}

        <button
          type="button"
          data-testid="quiz-back-btn"
          onClick={onExit}
          className="fintech-mint-grad mt-6 min-h-[50px] w-full rounded-2xl font-game text-sm font-black uppercase text-white shadow-md"
        >
          Back to Games
        </button>
      </div>
    )
  }

  return (
    <div data-testid="crypto-quiz-active" className="font-game space-y-4">
      {/* Progress & Counter */}
      <div className="fintech-card rounded-[24px] p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[10px] font-black uppercase text-[#6D4AFF]">
            {currentQ.topic}
          </span>
          <span
            data-testid="quiz-question-counter"
            className="tabular-nums font-black text-[#181433]"
          >
            {currentIndex + 1}/{total}
          </span>
        </div>

        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EDE9FE]">
          <div
            className="fintech-mint-grad h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question & 4 Options */}
      <div className="fintech-card rounded-[28px] p-5">
        <h2
          data-testid="quiz-question-text"
          className="text-base font-black leading-snug text-[#181433]"
        >
          {currentQ.question}
        </h2>

        <div className="mt-4 space-y-2.5">
          {currentQ.options.map((opt, idx) => {
            const isSelected = currentSelected === idx
            return (
              <button
                key={idx}
                type="button"
                data-testid={`quiz-option-${idx}`}
                onClick={() => handleSelectOption(idx)}
                className={`flex min-h-[50px] w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-2.5 text-left text-xs font-extrabold transition ${
                  isSelected
                    ? 'border-[#1E40AF] bg-[#EFF6FF] text-[#1E3A8A]'
                    : 'border-[#EDE9FE] bg-[#FAFAFF] text-[#181433] hover:border-[#C4B5FD]'
                }`}
              >
                <span className="leading-snug">{opt}</span>
                {isSelected && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1E40AF]" />}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          data-testid="quiz-next-btn"
          disabled={!hasSelection}
          onClick={handleNextOrSubmit}
          className={`mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl font-game text-sm font-black uppercase transition ${
            !hasSelection
              ? 'cursor-not-allowed bg-[#EDE9FE] text-[#68628A]'
              : 'bg-[#1E40AF] text-white shadow-[0_6px_0_#172554] active:translate-y-[2px] active:shadow-[0_2px_0_#172554]'
          }`}
        >
          {isLast ? 'Submit Quiz' : 'Next Question'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
