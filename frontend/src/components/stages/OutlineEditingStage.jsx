import { useState } from 'react'
import { clsx } from 'clsx'
import { Button } from '../ui/Button'

/**
 * 大纲编辑阶段组件
 * 支持拖拽排序（上下移动）、添加/删除章节和要点
 */
export function OutlineEditingStage({ outline = [], onConfirm, loading = false }) {
  const [sections, setSections] = useState(() => {
    if (outline && outline.length > 0) {
      return outline.map((item, index) => ({
        section: item.section ?? index + 1,
        title: item.title ?? '',
        points: item.points ?? ['']
      }))
    }
    return [
      { section: 1, title: '', points: [''] }
    ]
  })

  // 添加章节
  const addSection = () => {
    const newSection = {
      section: sections.length + 1,
      title: '',
      points: ['']
    }
    setSections([...sections, newSection])
  }

  // 删除章节
  const removeSection = (index) => {
    if (sections.length <= 1) return
    const newSections = sections.filter((_, i) => i !== index)
    setSections(newSections.map((s, i) => ({ ...s, section: i + 1 })))
  }

  // 添加要点
  const addPoint = (sectionIndex) => {
    const newSections = [...sections]
    newSections[sectionIndex].points.push('')
    setSections(newSections)
  }

  // 删除要点
  const removePoint = (sectionIndex, pointIndex) => {
    const newSections = [...sections]
    if (newSections[sectionIndex].points.length <= 1) return
    newSections[sectionIndex].points = newSections[sectionIndex].points.filter((_, i) => i !== pointIndex)
    setSections(newSections)
  }

  // 更新章节标题
  const updateSectionTitle = (index, title) => {
    const newSections = [...sections]
    newSections[index].title = title
    setSections(newSections)
  }

  // 更新要点内容
  const updatePoint = (sectionIndex, pointIndex, content) => {
    const newSections = [...sections]
    newSections[sectionIndex].points[pointIndex] = content
    setSections(newSections)
  }

  // 上移章节
  const moveSectionUp = (index) => {
    if (index === 0) return
    const newSections = [...sections]
    ;[newSections[index - 1], newSections[index]] = [newSections[index], newSections[index - 1]]
    setSections(newSections.map((s, i) => ({ ...s, section: i + 1 })))
  }

  // 下移章节
  const moveSectionDown = (index) => {
    if (index === sections.length - 1) return
    const newSections = [...sections]
    ;[newSections[index], newSections[index + 1]] = [newSections[index + 1], newSections[index]]
    setSections(newSections.map((s, i) => ({ ...s, section: i + 1 })))
  }

  const handleConfirm = () => {
    if (!canConfirm) return
    onConfirm?.(sections)
  }

  // 验证逻辑：每个章节标题非空，至少有一个非空要点
  const canConfirm = sections.every(section => {
    // 章节标题必填
    if (!section.title.trim()) return false
    // 至少有一个要点
    if (!section.points || section.points.length === 0) return false
    // 过滤空字符串后至少有一个非空要点
    const nonEmptyPoints = section.points.filter(p => p.trim())
    return nonEmptyPoints.length > 0
  })

  return (
    <div className="animate-in">
      {/* 标题 */}
      <div className="text-center mb-8">
        <h2 className="font-serif text-3xl mb-3" style={{ color: 'var(--ink)' }}>
          编辑文章大纲
        </h2>
        <p className="text-sm" style={{ color: 'var(--tea)' }}>
          您可以编辑、调整章节顺序，或添加新章节
        </p>
      </div>

      {/* 章节列表 */}
      <div className="space-y-6 mb-8">
        {sections.map((section, sectionIndex) => (
          <div
            key={sectionIndex}
            className="p-6 border border-[#E8E4DE] bg-white rounded-xl transition-all hover:shadow-md"
            style={{ borderLeft: '4px solid var(--bamboo)' }}
          >
            {/* 章节头部 */}
            <div className="flex items-center gap-3 mb-4">
              {/* 拖动手柄 */}
              <div className="text-lg cursor-grab active:cursor-grabbing px-2" style={{ color: 'var(--mist)' }}>
                ⋮⋮
              </div>

              {/* 章节序号 */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium text-white flex-shrink-0"
                style={{ background: 'var(--bamboo)' }}
              >
                {sectionIndex + 1}
              </div>

              {/* 章节标题输入 */}
              <input
                type="text"
                value={section.title}
                onChange={(e) => updateSectionTitle(sectionIndex, e.target.value)}
                placeholder="章节标题"
                className="flex-1 px-3 py-2 border-b-2 border-[#E8E4DE] bg-transparent font-serif text-base focus:border-bamboo focus:outline-none transition-colors"
                style={{ color: 'var(--ink)' }}
              />

              {/* 操作按钮 */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => moveSectionUp(sectionIndex)}
                  disabled={sectionIndex === 0}
                  className="p-2 hover:bg-[#E8E4DE] disabled:opacity-30 rounded-lg transition-colors"
                  title="上移"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 15l7-7 7 7" />
                  </svg>
                </button>
                <button
                  onClick={() => moveSectionDown(sectionIndex)}
                  disabled={sectionIndex === sections.length - 1}
                  className="p-2 hover:bg-[#E8E4DE] disabled:opacity-30 rounded-lg transition-colors"
                  title="下移"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <button
                  onClick={addSection}
                  className="p-2 hover:bg-bamboo/10 rounded-lg transition-colors"
                  title="添加章节"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="var(--bamboo)" strokeWidth="2">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
                <button
                  onClick={() => removeSection(sectionIndex)}
                  disabled={sections.length <= 1}
                  className="p-2 hover:bg-cinnabar/10 disabled:opacity-30 rounded-lg transition-colors"
                  title="删除章节"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="var(--cinnabar)" strokeWidth="2">
                    <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>

            {/* 要点列表 */}
            <div className="ml-14 space-y-3">
              {(section.points || []).map((point, pointIndex) => (
                <div key={pointIndex} className="flex items-center gap-3">
                  <span className="text-lg" style={{ color: 'var(--bamboo)' }}>•</span>
                  <input
                    type="text"
                    value={point}
                    onChange={(e) => updatePoint(sectionIndex, pointIndex, e.target.value)}
                    placeholder="要点内容"
                    className="flex-1 px-3 py-2 border-b border-[#E8E4DE] bg-transparent text-sm focus:border-bamboo focus:outline-none transition-colors"
                    style={{ color: 'var(--tea)' }}
                  />
                  <button
                    onClick={() => removePoint(sectionIndex, pointIndex)}
                    disabled={section.points.length <= 1}
                    className="p-1.5 hover:bg-cinnabar/10 disabled:opacity-30 rounded transition-colors"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="var(--tea)" strokeWidth="2">
                      <path d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
              <button
                onClick={() => addPoint(sectionIndex)}
                className="flex items-center gap-2 text-sm px-3 py-2 hover:bg-bamboo/10 rounded-lg transition-colors"
                style={{ color: 'var(--bamboo)' }}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                添加要点
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 提示 */}
      <div className="mb-6 p-4 border border-[#E8E4DE] bg-white/50 rounded-xl" style={{ color: 'var(--tea)' }}>
        <p className="text-xs">💡 点击章节标题或要点内容即可编辑 | 使用按钮添加/删除章节和要点</p>
      </div>

      {/* 确认按钮 */}
      <div className="flex justify-center gap-4">
        <Button
          variant="secondary"
          onClick={addSection}
        >
          添加章节
        </Button>
        <Button
          onClick={handleConfirm}
          isLoading={loading}
          disabled={!canConfirm}
          size="lg"
        >
          确认并生成正文
        </Button>
      </div>
    </div>
  )
}
