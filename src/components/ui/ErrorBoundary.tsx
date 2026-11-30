import { Component, type ReactNode } from 'react'
import { Alert } from './Alert'
import { Button } from './Button'

type Props = { children: ReactNode }
type State = { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      const isChunkError =
        this.state.error.name === 'ChunkLoadError' ||
        this.state.error.message.includes('Failed to fetch dynamically imported module')
      return (
        <div className="flex min-h-dvh items-center justify-center px-4">
          <Alert
            variant="danger"
            title={isChunkError ? 'Update available' : 'Something went wrong'}
            className="max-w-md"
          >
            <p className="text-sm text-ink-muted">
              {isChunkError
                ? 'A new version was deployed. Reload to continue.'
                : 'An unexpected error occurred. Try reloading the page.'}
            </p>
            <Button
              className="mt-4"
              type="button"
              onClick={() => window.location.reload()}
            >
              Reload
            </Button>
          </Alert>
        </div>
      )
    }
    return this.props.children
  }
}
