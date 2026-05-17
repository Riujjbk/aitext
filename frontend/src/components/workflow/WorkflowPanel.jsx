import { WorkflowItem } from './WorkflowItem'

const WORKFLOW_STEPS = [
  { id: 'title', number: 1, title: '标题生成' },
  { id: 'outline', number: 2, title: '大纲生成' },
  { id: 'content', number: 3, title: '正文生成' },
  { id: 'image', number: 4, title: '配图获取' },
  { id: 'publish', number: 5, title: '发布' },
]

export function WorkflowPanel({ currentStep, projectStatus }) {
  const getStepStatus = (stepId) => {
    const statusOrder = [
      'INIT',
      'TITLE_GENERATING', 'TITLE_GENERATED', 'TITLE_SELECTED',
      'OUTLINE_GENERATING', 'OUTLINE_GENERATED', 'OUTLINE_EDITED',
      'CONTENT_GENERATING', 'CONTENT_GENERATED',
      'IMAGE_ANALYZING', 'IMAGE_ANALYZED', 'IMAGE_FETCHING', 'IMAGE_FETCHED',
      'PUBLISHED',
    ]

    const currentIndex = statusOrder.indexOf(projectStatus)
    const stepIndexes = {
      title: [1, 2],
      outline: [3, 4, 5],
      content: [6, 7],
      image: [8, 9, 10, 11],
      publish: [12],
    }

    const stepMinIndex = Math.min(...stepIndexes[stepId])
    const stepMaxIndex = Math.max(...stepIndexes[stepId])

    if (currentIndex < stepMinIndex) return 'waiting'
    if (currentIndex >= stepMaxIndex) return 'completed'
    if (currentIndex === stepMinIndex) return 'running'
    return 'completed'
  }

  return (
    <div className="w-64 bg-deep-space-secondary p-4">
      <h3 className="text-sm font-semibold text-gray-400 mb-4">创作流程</h3>
      <div className="space-y-1">
        {WORKFLOW_STEPS.map((step) => (
          <WorkflowItem
            key={step.id}
            number={step.number}
            title={step.title}
            status={getStepStatus(step.id)}
          />
        ))}
      </div>
    </div>
  )
}