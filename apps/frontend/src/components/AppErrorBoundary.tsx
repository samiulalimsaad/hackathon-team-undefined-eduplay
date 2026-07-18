import { Component, type ErrorInfo, type ReactNode } from 'react'
import { GlobalErrorPage } from './GlobalErrorPage'

interface AppErrorBoundaryProps {
  children: ReactNode
}

interface AppErrorBoundaryState {
  error: unknown | null
}

/**
 * Last-resort app boundary for crashes outside TanStack Router's route-level
 * error handling. Keeps the app on a branded recovery screen instead of a
 * blank mount or raw Vite overlay.
 */
export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    error: null,
  }

  static getDerivedStateFromError(error: unknown): AppErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: unknown, errorInfo: ErrorInfo) {
    console.error('Unhandled app error:', error, errorInfo)
  }

  private handleRetry = () => {
    this.setState({ error: null })
  }

  render() {
    if (this.state.error) {
      return (
        <GlobalErrorPage
          error={this.state.error}
          onRetry={this.handleRetry}
          title="The app ran into a problem"
          description="EduPlay hit an unexpected error. Try rendering this screen again, reload the page, or jump back to home."
        />
      )
    }

    return this.props.children
  }
}

export default AppErrorBoundary
