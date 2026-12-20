import type { ScreenActionConfig } from '../../data/screens/screenConfig'

interface ActionButtonsProps {
  actions: readonly ScreenActionConfig[]
  onAction: (action: ScreenActionConfig) => void
}

export const ActionButtons = ({ actions, onAction }: ActionButtonsProps) => (
  <div className="action-grid">
    {actions.map((action) => (
      <button
        key={action.id}
        type="button"
        className={`action-button action-button--${action.style}`}
        onClick={() => {
          onAction(action)
        }}
      >
        {action.label}
      </button>
    ))}
  </div>
)
