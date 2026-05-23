import { useState } from 'react'
import { clsx } from 'clsx'
import { Button } from '../ui/Button'

/**
 * 标题选择阶段组件
 * 展示 AI 生成的多个标题方案供用户选择
 * 参考 frontend1 的卡片式设计
 */
export function TitleSelectingStage({ titleOptions = [], onConfirm, loading = false }) {
  const [selectedIndex, setSelectedIndex] = useState(0) // 0 表示第一个选项
  const [customTitle, setCustomTitle] = useState({ mainTitle: '', subTitle: '' })
  const [userDescription, setUserDescription] = useState('')

  const handleConfirm = () => {
    if (selectedIndex === -1) {
      // 自定义标题
      if (!customTitle.mainTitle.trim()) return
      onConfirm?.({
        index: -1,
        mainTitle: customTitle.mainTitle,
        subTitle: customTitle.subTitle,
        userDescription
      })
    } else {
      // 选择已有标题
      const selected = titleOptions[selectedIndex]
      if (!selected) return
      onConfirm?.({
        index: selectedIndex,
        mainTitle: selected.mainTitle,
        subTitle: selected.subTitle,
        userDescription
      })
    }
  }

  const canConfirm = selectedIndex >= 0 && selectedIndex < titleOptions.length

  return (
    <div className="animate-in">
      {/* 标题 */}
      <div className="text-center mb-10">
        <h2 className="font-serif text-3xl mb-3" style={{ color: 'var(--ink)' }}>
          选择标题方案
        </h2>
        <p className="text-sm" style={{ color: 'var(--tea)' }}>
          AI 为您生成了以下标题，请选择一个或自定义
        </p>
      </div>

      {/* 标题选项列表 */}
      <div className="space-y-4 mb-8">
        {titleOptions.map((option, index) => (
          <div
            key={index}
            className={clsx(
              'p-6 border-2 cursor-pointer transition-all duration-200 rounded-xl',
              selectedIndex === index
                ? 'border-bamboo shadow-lg'
                : 'border-[#E8E4DE] hover:border-bamboo/50'
            )}
            style={{
              background: selectedIndex === index ? 'rgba(143, 165, 143, 0.05)' : 'white'
            }}
            onClick={() => setSelectedIndex(index)}
          >
            <div className="flex items-start gap-4">
              {/* 单选框 */}
              <div
                className={clsx(
                  'w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-1',
                  selectedIndex === index
                    ? 'border-bamboo bg-bamboo'
                    : 'border-[#D4D0C8]'
                )}
              >
                {selectedIndex === index && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>

              {/* 内容 */}
              <div className="flex-1">
                <div className="font-serif text-lg font-medium mb-2" style={{ color: 'var(--ink)' }}>
                  {option.mainTitle}
                </div>
                <div className="text-sm mb-3" style={{ color: 'var(--tea)' }}>
                  {option.subTitle}
                </div>
                {(option.tags || []).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {option.tags.map((tag, j) => (
                      <span
                        key={j}
                        className="px-2 py-0.5 text-xs rounded-full border"
                        style={{ borderColor: 'var(--cinnabar)', color: 'var(--cinnabar)' }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* 自定义标题选项 */}
        <div
          className={clsx(
            'p-6 border-2 cursor-pointer transition-all duration-200 rounded-xl',
            selectedIndex === -1
              ? 'border-bamboo shadow-lg'
              : 'border-[#E8E4DE] hover:border-bamboo/50'
          )}
          style={{
            background: selectedIndex === -1 ? 'rgba(143, 165, 143, 0.05)' : 'white'
          }}
          onClick={() => setSelectedIndex(-1)}
        >
          <div className="flex items-start gap-4">
            {/* 单选框 */}
            <div
              className={clsx(
                'w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-1',
                selectedIndex === -1
                  ? 'border-bamboo bg-bamboo'
                  : 'border-[#D4D0C8]'
              )}
            >
              {selectedIndex === -1 && (
                <div className="w-2 h-2 rounded-full bg-white" />
              )}
            </div>

            {/* 内容 */}
            <div className="flex-1">
              <div className="font-serif text-lg font-medium mb-2" style={{ color: 'var(--ink)' }}>
                自定义标题
              </div>
            </div>
          </div>

          {/* 自定义输入框 */}
          {selectedIndex === -1 && (
            <div className="mt-4 ml-10 space-y-3">
              <input
                type="text"
                placeholder="输入主标题"
                value={customTitle.mainTitle}
                onChange={(e) => setCustomTitle({ ...customTitle, mainTitle: e.target.value })}
                className="w-full px-4 py-3 border border-[#D4D0C8] bg-white rounded-lg font-serif"
                style={{ color: 'var(--ink)' }}
                onClick={(e) => e.stopPropagation()}
              />
              <input
                type="text"
                placeholder="输入副标题"
                value={customTitle.subTitle}
                onChange={(e) => setCustomTitle({ ...customTitle, subTitle: e.target.value })}
                className="w-full px-4 py-3 border border-[#D4D0C8] bg-white rounded-lg"
                style={{ color: 'var(--tea)' }}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          )}
        </div>
      </div>

      {/* 补充描述 */}
      <div className="mb-8">
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--ink)' }}>
          补充描述（可选）
        </label>
        <p className="text-xs mb-3" style={{ color: 'var(--tea)' }}>
          补充您对文章的期望、重点强调的内容等
        </p>
        <textarea
          placeholder="例如：请重点强调技术原理，用通俗的语言讲解..."
          value={userDescription}
          onChange={(e) => setUserDescription(e.target.value)}
          rows={4}
          className="w-full px-4 py-3 border border-[#D4D0C8] bg-white rounded-lg resize-none"
          style={{ color: 'var(--tea)' }}
        />
      </div>

      {/* 确认按钮 */}
      <div className="flex justify-center">
        <Button
          onClick={handleConfirm}
          isLoading={loading}
          disabled={selectedIndex === -1 ? !customTitle.mainTitle.trim() : !canConfirm}
          size="lg"
          className="px-12"
        >
          确认并生成大纲
        </Button>
      </div>
    </div>
  )
}
