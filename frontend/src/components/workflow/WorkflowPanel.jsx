import { Link } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'

const AGENT_STEPS = [
  { id: 1, title: '生成标题', description: 'AI 分析选题，生成吸睛标题' },
  { id: 2, title: '规划大纲', description: '构建文章结构，理清脉络' },
  { id: 3, title: '撰写正文', description: '流式生成高质量文章内容' },
  { id: 4, title: '分析配图', description: '智能分析配图需求和位置' },
  { id: 5, title: '生成配图', description: '自动匹配高清无版权图片' },
  { id: 6, title: '图文合成', description: '将配图插入正文，完美呈现' },
]

export function WorkflowPanel({ projectStatus }) {
  const { user } = useAuthStore()

  // 根据 projectStatus 获取当前步骤
  const statusMap = {
    'INIT': 0,
    'TITLE_GENERATING': 1,
    'TITLE_GENERATED': 1,
    'TITLE_SELECTED': 2,
    'OUTLINE_GENERATING': 2,
    'OUTLINE_GENERATED': 2,
    'OUTLINE_EDITED': 2,
    'CONTENT_GENERATING': 3,
    'CONTENT_GENERATED': 4,
    'IMAGE_ANALYZING': 4,
    'IMAGE_ANALYZED': 5,
    'IMAGE_FETCHING': 5,
    'IMAGE_FETCHED': 5,
    'PUBLISHED': 6,
  }

  const currentStep = statusMap[projectStatus] ?? 0

  return (
    <aside
      className="w-72 flex flex-col h-full border-r border-[#E8E4DE]"
      style={{ background: 'linear-gradient(180deg, #FDFCFA 0%, #F8F6F2 100%)' }}
    >
      {/* Logo */}
      <div className="p-6">
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 border border-[#D4D0C8] flex items-center justify-center"
            style={{ background: 'var(--almond, #F0EBE3)' }}
          >
            <svg className="w-7 h-7" viewBox="0 0 32 32" fill="none">
              <rect x="4" y="2" width="24" height="28" rx="1" stroke="#8FA58F" strokeWidth="1.5"/>
              <line x1="8" y1="8" x2="24" y2="8" stroke="#8FA58F" strokeWidth="1"/>
              <line x1="8" y1="12" x2="20" y2="12" stroke="#8FA58F" strokeWidth="1"/>
              <line x1="8" y1="16" x2="24" y2="16" stroke="#8FA58F" strokeWidth="1"/>
              <line x1="8" y1="20" x2="16" y2="20" stroke="#8FA58F" strokeWidth="1"/>
              <path d="M20 22 L26 28" stroke="#C9A7A7" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <h1 className="font-serif text-lg" style={{ color: 'var(--ink, #4A4A4A)' }}>文渊阁</h1>
            <p className="text-xs tracking-widest" style={{ color: 'var(--tea, #B8A99A)' }}>提笔撰文</p>
          </div>
        </div>
      </div>

      <div className="ink-divider mx-6" />

      {/* Navigation */}
      <div className="px-4 flex-1 overflow-y-auto">
        <nav className="space-y-2">
          <Link to="/" className="sidebar-item active block">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" style={{ color: 'var(--tea)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                <path d="M9 22V12h6v10"/>
              </svg>
              <span className="text-sm">我的文稿</span>
            </div>
          </Link>

          <Link to="/collections" className="sidebar-item block">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" style={{ color: 'var(--tea)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z"/>
              </svg>
              <span className="text-sm">收藏卷集</span>
            </div>
          </Link>

          <Link to="/archive" className="sidebar-item block">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" style={{ color: 'var(--tea)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <path d="M3 9h18M9 21V9"/>
              </svg>
              <span className="text-sm">归档典藏</span>
            </div>
          </Link>
        </nav>

        {/* 创作流程时间线 */}
        <div className="mt-8">
          <h3 className="px-4 text-xs tracking-widest mb-4" style={{ color: 'var(--tea)' }}>
            创作流程
          </h3>

          <div className="flow-timeline">
            {AGENT_STEPS.map((step, index) => {
              const isCompleted = currentStep > step.id
              const isActive = currentStep === step.id
              const isPending = currentStep < step.id

              return (
                <div key={step.id} className="flow-item">
                  {/* 连接线 */}
                  {index < AGENT_STEPS.length - 1 && (
                    <div
                      className={`flow-line ${isCompleted ? 'completed' : ''}`}
                    />
                  )}

                  {/* 指示器 */}
                  <div
                    className={[
                      'flow-indicator',
                      isCompleted ? 'completed' : '',
                      isActive ? 'active' : '',
                      isPending ? 'pending' : ''
                    ].filter(Boolean).join(' ')}
                  >
                    {isCompleted ? (
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ) : (
                      <span className="text-xs font-medium">{step.id}</span>
                    )}
                  </div>

                  {/* 内容 */}
                  <div className="flow-content">
                    <div
                      className="flow-title"
                      style={{
                        color: isActive ? 'var(--ink)' : isCompleted ? 'var(--bamboo)' : 'var(--tea)'
                      }}
                    >
                      {step.title}
                    </div>
                    <div className="flow-desc" style={{ color: 'var(--tea)' }}>
                      {step.description}
                    </div>
                    {isActive && (
                      <div className="flow-status">
                        <span className="status-dot" />
                        执行中...
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="ink-divider mx-6" />

      {/* User */}
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 border border-[#D4D0C8] flex items-center justify-center text-sm font-serif"
            style={{ background: 'var(--almond)' }}
          >
            {user?.username?.charAt(0) || '墨'}
          </div>
          <div>
            <p className="text-sm">{user?.username || '访客'}</p>
            <p className="text-xs" style={{ color: 'var(--tea)' }}>修稿中</p>
          </div>
        </div>
      </div>

      {/* 额外样式 */}
      <style>{`
        .flow-timeline {
          position: relative;
        }

        .flow-item {
          position: relative;
          display: flex;
          gap: 14px;
          padding-bottom: 24px;
        }

        .flow-item:last-child {
          padding-bottom: 0;
        }

        .flow-line {
          position: absolute;
          left: 15px;
          top: 32px;
          width: 2px;
          height: calc(100% - 16px);
          background: var(--mist, #B8C4C4);
          transition: background 0.3s ease;
        }

        .flow-line.completed {
          background: var(--bamboo);
        }

        .flow-indicator {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 14px;
          transition: all 0.3s ease;
          border: 2px solid;
        }

        .flow-indicator.pending {
          background: var(--cloud, #F5F2ED);
          border-color: var(--mist, #B8C4C4);
          color: var(--tea);
        }

        .flow-indicator.active {
          background: rgba(201, 167, 167, 0.1);
          border-color: var(--cinnabar);
          color: var(--cinnabar);
          box-shadow: 0 0 0 4px rgba(201, 167, 167, 0.1);
        }

        .flow-indicator.completed {
          background: var(--bamboo);
          border-color: var(--bamboo);
          color: white;
        }

        .flow-content {
          flex: 1;
          min-width: 0;
          padding-top: 4px;
        }

        .flow-title {
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 2px;
          transition: color 0.3s ease;
        }

        .flow-desc {
          font-size: 12px;
          line-height: 1.4;
          opacity: 0.8;
        }

        .flow-status {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 6px;
          font-size: 12px;
          font-weight: 500;
          color: var(--cinnabar);
        }

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--cinnabar);
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </aside>
  )
}
