'use client'

import { useState } from 'react'

export default function PromptOutput({ prompt }: { prompt: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
    } catch {
      const el = document.createElement('textarea')
      el.value = prompt
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="bg-white rounded-[24px] border border-[#E5E7EB] shadow-card overflow-hidden animate-slide-up hover:shadow-card-hover transition-shadow">
      {/* ヘッダー */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] bg-[#FAFAFA]">
        <div>
          <h2 className="font-bold text-[#111827] text-sm">生成されたプロンプト</h2>
          <p className="text-xs text-[#6B7280] mt-0.5">このまま ChatGPT に貼り付けてください</p>
        </div>
        <button
          onClick={handleCopy}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
            copied
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-600'
              : 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-sm hover:from-violet-600 hover:to-purple-700 hover:-translate-y-0.5 active:translate-y-0 shadow-violet-glow'
          }`}
        >
          {copied ? (
            <><span>✓</span> コピーしました</>
          ) : (
            <><span>📋</span> ChatGPTに貼り付ける</>
          )}
        </button>
      </div>

      {/* プロンプト本文 */}
      <div className="relative">
        <pre className="text-xs text-[#374151] whitespace-pre-wrap font-mono leading-relaxed p-6 max-h-[520px] overflow-y-auto">
          {prompt}
        </pre>
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white to-transparent" />
      </div>

      {/* フッター */}
      <div className="px-6 py-3 border-t border-[#E5E7EB] bg-[#FAFAFA] flex items-center justify-between">
        <span className="text-xs text-[#D1D5DB]">{prompt.length.toLocaleString()} 文字</span>
        <button
          onClick={handleCopy}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
            copied ? 'text-emerald-500' : 'text-[#9CA3AF] hover:text-violet-500'
          }`}
        >
          {copied ? '✓ コピー済み' : 'コピー'}
        </button>
      </div>
    </div>
  )
}
