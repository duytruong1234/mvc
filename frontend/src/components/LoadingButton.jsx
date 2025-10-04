import React from 'react'
import { getButtonStyles } from '../utils/designTokens'

const LoadingButton = ({
  children,
  loading = false,
  disabled = false,
  loadingText = 'Loading...',
  variant = 'primary',
  size = 'base',
  className = '',
  onClick,
  type = 'button',
  ...props
}) => {
  const isDisabled = disabled || loading
  const buttonStyles = getButtonStyles(variant, size)

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center border border-transparent text-sm font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      style={{
        height: buttonStyles.height,
        paddingLeft: buttonStyles.paddingX,
        paddingRight: buttonStyles.paddingX,
        borderRadius: buttonStyles.borderRadius,
        fontWeight: buttonStyles.fontWeight,
        backgroundColor: buttonStyles.backgroundColor,
        color: buttonStyles.color,
        transition: buttonStyles.transition,
      }}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {loading ? loadingText : children}
    </button>
  )
}

export default LoadingButton