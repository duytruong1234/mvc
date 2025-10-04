import { useCallback } from 'react'
import { useToast } from './useToast'

export const useErrorHandler = () => {
  const { showError, showSuccess, showWarning, showInfo } = useToast()

  const handleApiError = useCallback((error, customMessage = null) => {
    console.error('API Error:', error)

    let message = customMessage || 'An unexpected error occurred'

    if (error?.response) {
      // Server responded with error status
      const status = error.response.status
      const data = error.response.data

      switch (status) {
        case 400:
          message = data?.message || 'Bad request. Please check your input.'
          break
        case 401:
          message = 'You are not authorized. Please log in again.'
          // Could redirect to login here
          break
        case 403:
          message = 'You do not have permission to perform this action.'
          break
        case 404:
          message = data?.message || 'The requested resource was not found.'
          break
        case 409:
          message = data?.message || 'Conflict occurred. Please try again.'
          break
        case 422:
          message = data?.message || 'Validation failed. Please check your input.'
          break
        case 429:
          message = 'Too many requests. Please wait a moment and try again.'
          break
        case 500:
          message = 'Server error. Please try again later.'
          break
        case 502:
        case 503:
        case 504:
          message = 'Service temporarily unavailable. Please try again later.'
          break
        default:
          message = data?.message || `Error ${status}: ${data?.error || 'Unknown error'}`
      }
    } else if (error?.request) {
      // Network error
      message = 'Network error. Please check your connection and try again.'
    } else if (error?.message) {
      // Other error
      message = error.message
    }

    showError(message)
    return message
  }, [showError])

  const handleApiSuccess = useCallback((message, duration) => {
    showSuccess(message, duration)
  }, [showSuccess])

  const handleApiWarning = useCallback((message, duration) => {
    showWarning(message, duration)
  }, [showWarning])

  const handleApiInfo = useCallback((message, duration) => {
    showInfo(message, duration)
  }, [showInfo])

  const withErrorHandling = useCallback((asyncFn, options = {}) => {
    const {
      successMessage,
      errorMessage,
      showSuccessToast = true,
      showErrorToast = true
    } = options

    return async (...args) => {
      try {
        const result = await asyncFn(...args)

        if (showSuccessToast && successMessage) {
          showSuccess(successMessage)
        }

        return result
      } catch (error) {
        if (showErrorToast) {
          handleApiError(error, errorMessage)
        }
        throw error // Re-throw so calling code can handle if needed
      }
    }
  }, [handleApiError, showSuccess])

  return {
    handleApiError,
    handleApiSuccess,
    handleApiWarning,
    handleApiInfo,
    withErrorHandling
  }
}

export default useErrorHandler