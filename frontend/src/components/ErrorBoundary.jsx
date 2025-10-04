import React from 'react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0
    }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo })

    // Log error to console in development
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo)
    }

    // Here you could send error to error reporting service
    // Example: sendErrorToService(error, errorInfo, this.props.componentName)
  }

  handleRetry = () => {
    this.setState(prevState => ({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: prevState.retryCount + 1
    }))
  }

  handleReportError = () => {
    const { error, errorInfo } = this.state
    const errorReport = {
      message: error?.message || 'Unknown error',
      stack: error?.stack || 'No stack trace',
      componentStack: errorInfo?.componentStack || 'No component stack',
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      retryCount: this.state.retryCount
    }

    // Copy error details to clipboard
    navigator.clipboard.writeText(JSON.stringify(errorReport, null, 2))
      .then(() => alert('Error details copied to clipboard. Please send this to support.'))
      .catch(() => alert('Failed to copy error details. Please screenshot this page.'))

    // Here you could also send to error reporting service
    console.log('Error Report:', errorReport)
  }

  render() {
    if (this.state.hasError) {
      const { fallback: Fallback, componentName = 'component' } = this.props
      const { error, retryCount } = this.state
      const maxRetries = this.props.maxRetries || 3

      // If custom fallback is provided, use it
      if (Fallback) {
        return <Fallback error={error} retry={this.handleRetry} />
      }

      return (
        <div className='min-h-[400px] flex items-center justify-center bg-gray-50 p-4'>
          <div className='max-w-lg w-full bg-white rounded-lg shadow-lg p-6 text-center'>
            <div className='w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4'>
              <svg className='w-8 h-8 text-red-600' fill='currentColor' viewBox='0 0 20 20'>
                <path fillRule='evenodd' d='M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z' clipRule='evenodd' />
              </svg>
            </div>

            <h2 className='text-xl font-semibold text-gray-900 mb-2'>
              Something went wrong
            </h2>

            <p className='text-gray-600 mb-4'>
              We encountered an error while loading the {componentName}.
              {retryCount < maxRetries ? ' You can try again.' : ' Please refresh the page or contact support.'}
            </p>

            <div className='flex flex-col sm:flex-row gap-3 justify-center'>
              {retryCount < maxRetries && (
                <button
                  onClick={this.handleRetry}
                  className='bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors'
                >
                  Try Again ({retryCount}/{maxRetries})
                </button>
              )}

              <button
                onClick={() => window.location.reload()}
                className='bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors'
              >
                Reload Page
              </button>

              <button
                onClick={this.handleReportError}
                className='bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors'
              >
                Report Error
              </button>
            </div>

            {import.meta.env.DEV && error && (
              <details className='mt-6 text-left'>
                <summary className='cursor-pointer text-gray-600 text-sm'>Error Details (Development)</summary>
                <div className='mt-2 p-3 bg-gray-100 rounded text-xs font-mono text-gray-800 max-h-40 overflow-auto'>
                  <div className='mb-2'>
                    <strong>Error:</strong> {error.message}
                  </div>
                  {error.stack && (
                    <div>
                      <strong>Stack:</strong>
                      <pre className='whitespace-pre-wrap mt-1'>{error.stack}</pre>
                    </div>
                  )}
                </div>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
