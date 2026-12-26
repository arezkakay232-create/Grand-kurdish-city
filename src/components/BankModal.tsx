import { useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Banknote,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  MapPin,
  Wallet,
  X,
} from 'lucide-react';
import { Language } from '../game/types';

interface BankModalProps {
  mode: 'bank' | 'atm';
  language: Language;
  playerName: string;
  cash: number;
  bankBalance: number;
  hasAtmCard: boolean;
  salaryAmount: number;
  salaryCooldownSec: number;
  onIssueCard: () => boolean;
  onDeposit: (amount: number) => boolean;
  onWithdraw: (amount: number) => boolean;
  onCollectSalary: () => boolean;
  onSetGpsToBank: () => void;
  onClose: () => void;
}

const PRESETS = [50, 100, 250, 500] as const;

export function BankModal({
  mode,
  language,
  playerName,
  cash,
  bankBalance,
  hasAtmCard,
  salaryAmount,
  salaryCooldownSec,
  onIssueCard,
  onDeposit,
  onWithdraw,
  onCollectSalary,
  onSetGpsToBank,
  onClose,
}: BankModalProps) {
  const isCkb = language === 'ckb';
  const [statusFlash, setStatusFlash] = useState<string | null>(null);
  const needsCardAtAtm = mode === 'atm' && !hasAtmCard;

  const flashMsg = (ckb: string, en: string) => {
    setStatusFlash(isCkb ? ckb : en);
    window.setTimeout(() => setStatusFlash(null), 2200);
  };

  const formatTimer = (sec: number) => {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  const salaryProgress = Math.max(0, Math.min(100, ((90 - salaryCooldownSec) / 90) * 100));

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 pointer-events-auto">
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border-2 border-emerald-500/70 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-emerald-950 via-slate-950 to-slate-900 border-b border-emerald-500/30">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
              {mode === 'bank' ? (
                <Building2 className="w-6 h-6 text-amber-300" />
              ) : (
                <CreditCard className="w-6 h-6 text-emerald-300" />
              )}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-white">
                {mode === 'bank'
                  ? isCkb
                    ? 'بانکی ناوەندی کوردستان'
                    : 'Kurdistan Central Bank'
                  : isCkb
                  ? 'ئامێری ATM ـی شەقام'
                  : 'Street ATM Machine'}
              </h2>
              <p className="text-xs text-emerald-300/90">
                {mode === 'bank'
                  ? isCkb
                    ? 'هەڵگرتنی پارە · دروستکردنی کارتی ATM · مووچە'
                    : 'Vault Deposit · ATM Card · Salary'
                  : isCkb
                  ? 'ڕاکێشانی مووچە · هەڵگرتن و دەرهێنانی پارە'
                  : 'Salary Claim · Fast Deposit & Withdraw'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          {/* Interactive Metallic ATM Card Visual */}
          <div className="relative rounded-2xl p-4 sm:p-5 overflow-hidden bg-gradient-to-br from-emerald-700 via-teal-800 to-slate-950 border border-amber-300/60 shadow-xl">
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-amber-400/15 blur-xl pointer-events-none" />
            <div className="absolute -left-6 -bottom-6 w-28 h-28 rounded-full bg-emerald-400/15 blur-xl pointer-events-none" />
            <div className="relative flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-7 rounded-md bg-gradient-to-br from-amber-200 to-amber-500 border border-amber-100/80 shadow-inner" />
                <span className="text-[11px] font-bold tracking-wider uppercase text-amber-200">
                  {isCkb ? 'کارتی ATM ـی کوردستان' : 'KURDISTAN ATM'}
                </span>
              </div>
              {hasAtmCard ? (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/60 text-emerald-200 text-[10px] font-extrabold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  {isCkb ? 'چالاکە' : 'ACTIVE'}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-200 text-[10px] font-extrabold flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  {isCkb ? 'دەرنەکراوە' : 'NOT ISSUED'}
                </span>
              )}
            </div>
            <div className="relative mt-4 font-display text-lg sm:text-xl tracking-[0.2em] text-white/95 tabular-nums">
              {hasAtmCard ? '4920  7701  2026  8840' : '••••  ••••  ••••  ••••'}
            </div>
            <div className="relative mt-3 flex items-center justify-between text-xs">
              <span className="text-emerald-100/90 font-semibold truncate">
                {playerName || (isCkb ? 'ئارێز هێرش' : 'Arez Hersh')}
              </span>
              <span className="font-display font-bold text-amber-300 tabular-nums">
                {bankBalance.toLocaleString()} {isCkb ? 'دینار' : 'IQD'}
              </span>
            </div>
          </div>

          {/* Balances Strip */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-950/85 border border-slate-800 p-3 flex items-center gap-3">
              <Wallet className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <div className="text-[11px] text-slate-400">{isCkb ? 'پارەی دەست (کاش)' : 'Cash on Hand'}</div>
                <div className="font-display font-extrabold text-lg text-emerald-400 tabular-nums">
                  {cash.toLocaleString()} {isCkb ? 'دینار' : 'IQD'}
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-slate-950/85 border border-slate-800 p-3 flex items-center gap-3">
              <Building2 className="w-5 h-5 text-amber-300 shrink-0" />
              <div>
                <div className="text-[11px] text-slate-400">{isCkb ? 'پارەی ناو بانک' : 'Bank Balance'}</div>
                <div className="font-display font-extrabold text-lg text-amber-300 tabular-nums">
                  {bankBalance.toLocaleString()} {isCkb ? 'دینار' : 'IQD'}
                </div>
              </div>
            </div>
          </div>

          {statusFlash ? (
            <div className="rounded-xl bg-emerald-950/90 border border-emerald-400 px-3.5 py-2 text-center text-xs font-extrabold text-emerald-200 animate-pulse">
              {statusFlash}
            </div>
          ) : null}

          {/* Issue ATM Card Prompt OR ATM Lock Notice */}
          {!hasAtmCard ? (
            mode === 'bank' ? (
              <button
                onClick={() => {
                  if (onIssueCard()) {
                    flashMsg('کارتی ATM بە سەرکەوتوویی دروست کرا!', 'ATM Card activated!');
                  }
                }}
                className="w-full py-3.5 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
              >
                <CreditCard className="w-5 h-5" />
                <span>
                  {isCkb ? 'دروستکردنی کارتی ATM (خۆڕایی)' : 'Issue Free ATM Card'}
                </span>
              </button>
            ) : (
              <div className="rounded-2xl bg-amber-950/50 border border-amber-400/60 p-4 space-y-3 text-center">
                <p className="text-xs sm:text-sm text-amber-100 font-semibold">
                  {isCkb
                    ? 'بۆ بەکارهێنانی ئامێری ATM و وەرگرتنی مووچە، سەرەتا بچۆ بانکی ناوەندی و کارتی ATM وەربگرە.'
                    : 'Visit the Central Bank first to issue your free ATM Card before using street ATMs.'}
                </p>
                <button
                  onClick={() => {
                    onSetGpsToBank();
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  <span>{isCkb ? 'نیشاندانی شوێنی بانک لەسەر نەخشە' : 'Set GPS to Central Bank'}</span>
                </button>
              </div>
            )
          ) : null}

          {/* Salary Withdrawal Card (Active with ATM Card!) */}
          <div className="rounded-2xl bg-slate-950/90 border border-emerald-500/40 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-emerald-400" />
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-white">
                    {isCkb ? 'مووچەی مانگانە (ATM Salary)' : 'Monthly Salary Payout'}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {isCkb
                      ? 'لەگەڵ هەر ئەرک و خانوویەک مووچەکەت زیاد دەکات'
                      : 'Grows with completed missions & owned homes'}
                  </div>
                </div>
              </div>
              <span className="font-display font-extrabold text-lg text-emerald-300 tabular-nums">
                +{salaryAmount} {isCkb ? 'دینار' : 'IQD'}
              </span>
            </div>

            {salaryCooldownSec > 0 ? (
              <div className="space-y-1.5">
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-300"
                    style={{ width: `${salaryProgress}%` }}
                  />
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-300 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {isCkb
                      ? `مووچەی داهاتوو دوای ${formatTimer(salaryCooldownSec)}`
                      : `Next paycheck in ${formatTimer(salaryCooldownSec)}`}
                  </span>
                </div>
              </div>
            ) : (
              <button
                disabled={!hasAtmCard}
                onClick={() => {
                  if (onCollectSalary()) {
                    flashMsg(`+${salaryAmount} دینار مووچە وەرگیرا!`, `+${salaryAmount} IQD salary dispensed!`);
                  }
                }}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
              >
                <Banknote className="w-5 h-5" />
                <span>
                  {isCkb ? `وەرگرتنی مووچە (+${salaryAmount} دینار)` : `Claim Salary (+${salaryAmount} IQD)`}
                </span>
              </button>
            )}
          </div>

          {/* Deposit & Withdraw Controls */}
          {!needsCardAtAtm ? (
            <div className="space-y-3">
              {/* Deposit */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <ArrowDownToLine className="w-4 h-4" />
                  <span>{isCkb ? 'هەڵگرتنی پارە لە بانک (Deposit)' : 'Deposit Cash to Bank'}</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {PRESETS.map((amt) => (
                    <button
                      key={`dep-${amt}`}
                      disabled={cash < amt}
                      onClick={() => {
                        if (onDeposit(amt)) flashMsg(`${amt} دینار خرایە بانک`, `Deposited ${amt} IQD`);
                      }}
                      className="py-2 rounded-xl bg-slate-800 hover:bg-emerald-600 disabled:opacity-40 text-white font-display font-bold text-xs transition-colors"
                    >
                      {amt} {isCkb ? 'دینار' : 'IQD'}
                    </button>
                  ))}
                  <button
                    disabled={cash <= 0}
                    onClick={() => {
                      if (cash > 0 && onDeposit(cash)) {
                        flashMsg('هەموو پارەکەت هەڵگیرا', 'All cash deposited');
                      }
                    }}
                    className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs transition-colors"
                  >
                    {isCkb ? 'هەموو' : 'All'}
                  </button>
                </div>
              </div>

              {/* Withdraw */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <ArrowUpFromLine className="w-4 h-4" />
                  <span>{isCkb ? 'دەرهێنانی پارە لە بانک (Withdraw)' : 'Withdraw Cash from Bank'}</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {PRESETS.map((amt) => (
                    <button
                      key={`wd-${amt}`}
                      disabled={bankBalance < amt}
                      onClick={() => {
                        if (onWithdraw(amt)) flashMsg(`${amt} دینار دەرهێنرا`, `Withdrew ${amt} IQD`);
                      }}
                      className="py-2 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-40 text-white font-display font-bold text-xs transition-colors"
                    >
                      {amt} {isCkb ? 'دینار' : 'IQD'}
                    </button>
                  ))}
                  <button
                    disabled={bankBalance <= 0}
                    onClick={() => {
                      if (bankBalance > 0 && onWithdraw(bankBalance)) {
                        flashMsg('هەموو پارەکەت دەرهێنرا', 'All balance withdrawn');
                      }
                    }}
                    className="py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-extrabold text-xs transition-colors"
                  >
                    {isCkb ? 'هەموو' : 'All'}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
