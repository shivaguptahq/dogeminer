import React, { useMemo, useRef, useState } from 'react'
import { ChevronLeft, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useDogeRush } from '../context/useDogeRush'
import { validateDogecoinAddress } from '../utils/walletValidation'

export function WithdrawalScreen({ onBack }) {
  const {
    availableBalance,
    pendingWithdrawalAmount,
    minWithdrawalDoge,
    withdrawals,
    submitDemoWithdrawal,
  } = useDogeRush()

  const [amountInput, setAmountInput] = useState('')
  const [addressInput, setAddressInput] = useState('')
  const [touched, setTouched] = useState({ amount: false, address: false })
  const [confirmation, setConfirmation] = useState(null)
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLockRef = useRef(false)

  // Strict numeric sanitization (digits + single decimal point, up to 4 decimals)
  const handleAmountChange = (e) => {
    const raw = e.target.value
    if (raw === '') {
      setAmountInput('')
      return
    }
    if (/^\d+(\.\d{0,4})?$/.test(raw)) {
      setAmountInput(raw)
    }
  }

  const handleMaxFill = () => {
    const floored = Math.floor(availableBalance * 10000) / 10000
    setAmountInput(floored > 0 ? floored.toFixed(2) : '')
    setTouched((t) => ({ ...t, amount: true }))
  }

  const validation = useMemo(() => {
    const numeric = Number(amountInput)
    let amountError = null
    if (!amountInput || !Number.isFinite(numeric) || numeric <= 0) {
      amountError = 'Enter a valid withdrawal amount.'
    } else if (numeric < minWithdrawalDoge) {
      amountError = `Minimum withdrawal is ${minWithdrawalDoge} DOGE.`
    } else if (numeric > availableBalance) {
      amountError = 'Insufficient DOGE balance.'
    }

    const addrRes = validateDogecoinAddress(addressInput)
    const addressError = addrRes.valid ? null : addrRes.reason

    return {
      amountError,
      addressError,
      isValid: !amountError && !addressError,
    }
  }, [amountInput, addressInput, availableBalance, minWithdrawalDoge])

  const handleSubmit = (e) => {
    e.preventDefault()
    setTouched({ amount: true, address: true })
    setSubmitError(null)
    setConfirmation(null)

    if (submitLockRef.current || isSubmitting || !validation.isValid) return

    submitLockRef.current = true
    setIsSubmitting(true)

    const res = submitDemoWithdrawal({
      amount: amountInput,
      address: addressInput,
    })

    if (res.ok) {
      setConfirmation({
        id: res.request.id,
        amount: res.request.amount,
      })
      setAmountInput('')
      setAddressInput('')
      setTouched({ amount: false, address: false })
    } else {
      setSubmitError(res.error)
    }

    setIsSubmitting(false)
    submitLockRef.current = false
  }

  return (
    <div data-testid="withdrawal-screen" className="font-game space-y-5 pb-6 pt-1">
      {/* Simple Back Navigation Control Only */}
      <div>
        <button
          type="button"
          data-testid="withdraw-back-btn"
          onClick={onBack}
          className="inline-flex min-h-[42px] items-center gap-1 rounded-xl px-1 text-sm font-black text-[#181433] transition hover:text-[#1E40AF]"
        >
          <ChevronLeft className="h-5 w-5" />
          Back
        </button>
      </div>

      {/* Confirmation or Submission Error */}
      {confirmation && (
        <div
          data-testid="withdraw-confirmation"
          className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 text-xs text-[#065F46]"
        >
          <p className="flex items-center gap-1.5 font-black text-[#059669]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Withdrawal request submitted successfully.
          </p>
          <p className="mt-1 font-bold">
            Amount: {confirmation.amount.toFixed(2)} DOGE • Request ID: {confirmation.id}
          </p>
        </div>
      )}

      {submitError && (
        <p className="flex items-center gap-1.5 rounded-xl bg-[#FEE2E2] px-3 py-2.5 text-xs font-bold text-[#DC2626]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {submitError}
        </p>
      )}

      {/* Full-Screen Form Directly on Screen Canvas (No Large Card/Box) */}
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Amount Input with Available + Minimum + Integrated Inside MAX */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[#68628A]">
            <label htmlFor="withdraw-amount" className="text-[#181433]">
              Amount
            </label>
            <span data-testid="withdraw-available-balance" className="tabular-nums">
              Available: {availableBalance.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })} DOGE
            </span>
          </div>

          <div className="relative flex items-center">
            <input
              id="withdraw-amount"
              data-testid="withdraw-amount-input"
              type="text"
              inputMode="decimal"
              value={amountInput}
              onChange={handleAmountChange}
              onBlur={() => setTouched((t) => ({ ...t, amount: true }))}
              placeholder="0.00"
              className="tabular-nums min-h-[52px] w-full rounded-2xl border-2 border-[#D6CFF7] bg-white pl-4 pr-28 text-base font-black text-[#181433] outline-none transition focus:border-[#1E40AF]"
            />

            <div className="absolute right-3.5 flex items-center gap-2.5">
              <span className="text-xs font-black text-[#68628A]">DOGE</span>
              <button
                type="button"
                data-testid="withdraw-max-inline"
                onClick={handleMaxFill}
                className="cursor-pointer text-xs font-black uppercase text-[#1E40AF] transition hover:text-[#172554]"
              >
                MAX
              </button>
            </div>
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[11px] font-bold text-[#68628A]">
            <span>Minimum Withdrawal: {minWithdrawalDoge} DOGE</span>
            {pendingWithdrawalAmount > 0 && (
              <span>Pending: {pendingWithdrawalAmount.toFixed(2)} DOGE</span>
            )}
          </div>

          {touched.amount && validation.amountError && (
            <p data-testid="amount-error" className="mt-1 text-xs font-bold text-[#DC2626]">
              {validation.amountError}
            </p>
          )}
        </div>

        {/* Dogecoin Wallet Address */}
        <div>
          <label
            htmlFor="withdraw-address"
            className="mb-1.5 block text-xs font-bold text-[#181433]"
          >
            Dogecoin Wallet Address
          </label>
          <input
            id="withdraw-address"
            data-testid="withdraw-address-input"
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, address: true }))}
            placeholder="Enter your Dogecoin wallet address"
            className="min-h-[52px] w-full rounded-2xl border-2 border-[#D6CFF7] bg-white px-4 text-sm font-bold text-[#181433] outline-none transition focus:border-[#1E40AF]"
          />
          {touched.address && validation.addressError && (
            <p data-testid="address-error" className="mt-1 text-xs font-bold text-[#DC2626]">
              {validation.addressError}
            </p>
          )}
        </div>

        <button
          type="submit"
          data-testid="request-withdrawal-btn"
          disabled={!validation.isValid || isSubmitting}
          className={`min-h-[54px] w-full rounded-2xl font-game text-sm font-black tracking-wide uppercase transition ${
            !validation.isValid || isSubmitting
              ? 'cursor-not-allowed bg-[#D6CFF7] text-[#68628A]'
              : 'bg-[#1E40AF] text-white shadow-[0_6px_0_#172554,0_12px_24px_-6px_rgba(30,64,175,0.4)] active:translate-y-[2px] active:shadow-[0_2px_0_#172554]'
          }`}
        >
          REQUEST WITHDRAWAL
        </button>
      </form>

      {/* Withdrawal History Directly Below Form (No Outer Card) */}
      <section data-testid="withdrawal-history-section" className="space-y-2 pt-2">
        <h2 className="text-base font-black text-[#181433]">Withdrawal History</h2>

        {withdrawals.length === 0 ? (
          <p
            data-testid="withdrawal-empty-state"
            className="py-6 text-center text-sm font-bold text-[#68628A]"
          >
            No withdrawal requests yet.
          </p>
        ) : (
          <div className="divide-y divide-[#D6CFF7]/80">
            {withdrawals.map((wd) => (
              <div
                key={wd.id}
                data-testid="withdrawal-history-row"
                className="flex items-center justify-between gap-2 py-3.5"
              >
                <div className="min-w-0">
                  <p className="tabular-nums text-[15px] font-black text-[#181433]">
                    {Number(wd.amount).toFixed(2)} DOGE
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-[#68628A]">
                    {wd.address} • {wd.timestamp}
                  </p>
                </div>

                <span
                  className={`shrink-0 text-xs font-black uppercase ${
                    wd.status === 'Approved'
                      ? 'text-[#059669]'
                      : wd.status === 'Rejected'
                        ? 'text-[#DC2626]'
                        : 'text-[#D97706]'
                  }`}
                >
                  {wd.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
