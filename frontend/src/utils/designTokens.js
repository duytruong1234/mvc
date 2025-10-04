import { designTokens } from '../constants/designTokens'

/**
 * Utility functions for working with design tokens
 */

// Color utilities
export const getColor = (colorPath, shade = 500) => {
  const pathParts = colorPath.split('.')
  let colorObj = designTokens.colors

  for (const part of pathParts) {
    colorObj = colorObj[part]
    if (!colorObj) return designTokens.colors.neutral[shade]
  }

  return colorObj[shade] || colorObj
}

// Spacing utilities
export const getSpacing = (size) => designTokens.spacing[size] || `${size}px`

// Typography utilities
export const getFontSize = (size) => designTokens.typography.fontSize[size] || designTokens.typography.fontSize.base
export const getFontWeight = (weight) => designTokens.typography.fontWeight[weight] || designTokens.typography.fontWeight.normal
export const getLineHeight = (height) => designTokens.typography.lineHeight[height] || designTokens.typography.lineHeight.normal

// Shadow utilities
export const getShadow = (size) => designTokens.shadows[size] || designTokens.shadows.base

// Border radius utilities
export const getBorderRadius = (size) => designTokens.borderRadius[size] || designTokens.borderRadius.base

// Transition utilities
export const getTransition = (speed) => designTokens.transitions[speed] || designTokens.transitions.base

// Component-specific utilities
export const getButtonStyles = (variant = 'primary', size = 'base') => {
  const baseStyles = {
    height: designTokens.components.button.height[size],
    paddingX: designTokens.components.button.paddingX[size],
    borderRadius: designTokens.borderRadius.md,
    fontWeight: designTokens.typography.fontWeight.medium,
    transition: designTokens.transitions.base,
  }

  const variants = {
    primary: {
      backgroundColor: designTokens.colors.primary[600],
      color: 'white',
      hover: {
        backgroundColor: designTokens.colors.primary[700],
      }
    },
    secondary: {
      backgroundColor: designTokens.colors.secondary[100],
      color: designTokens.colors.secondary[800],
      hover: {
        backgroundColor: designTokens.colors.secondary[200],
      }
    },
    success: {
      backgroundColor: designTokens.colors.success[600],
      color: 'white',
      hover: {
        backgroundColor: designTokens.colors.success[700],
      }
    },
    danger: {
      backgroundColor: designTokens.colors.error[600],
      color: 'white',
      hover: {
        backgroundColor: designTokens.colors.error[700],
      }
    }
  }

  return {
    ...baseStyles,
    ...variants[variant]
  }
}

export const getInputStyles = () => ({
  height: designTokens.components.input.height,
  paddingX: designTokens.components.input.paddingX,
  borderRadius: designTokens.components.input.borderRadius,
  border: `1px solid ${designTokens.colors.neutral[300]}`,
  fontSize: designTokens.typography.fontSize.base,
  transition: designTokens.transitions.base,
  focus: {
    borderColor: designTokens.colors.primary[500],
    boxShadow: `0 0 0 3px rgba(59, 130, 246, 0.1)`,
  }
})

export const getCardStyles = () => ({
  padding: designTokens.components.card.padding,
  borderRadius: designTokens.components.card.borderRadius,
  boxShadow: designTokens.components.card.shadow,
  backgroundColor: 'white',
  transition: designTokens.transitions.base,
})

// Theme utilities
export const applyTheme = (theme) => {
  const root = document.documentElement

  if (theme === 'dark') {
    // Apply dark theme overrides
    root.style.setProperty('--color-primary-500', designTokens.colors.primary[400])
    root.style.setProperty('--color-secondary-500', designTokens.colors.secondary[400])
    root.style.setProperty('--color-neutral-100', designTokens.colors.neutral[800])
    root.style.setProperty('--color-neutral-900', designTokens.colors.neutral[100])
  } else {
    // Apply light theme (default)
    root.style.setProperty('--color-primary-500', designTokens.colors.primary[500])
    root.style.setProperty('--color-secondary-500', designTokens.colors.secondary[500])
    root.style.setProperty('--color-neutral-100', designTokens.colors.neutral[100])
    root.style.setProperty('--color-neutral-900', designTokens.colors.neutral[900])
  }
}

// CSS class generators
export const generateColorClasses = () => {
  const classes = []

  // Generate text color classes
  Object.keys(designTokens.colors).forEach(color => {
    if (typeof designTokens.colors[color] === 'object') {
      Object.keys(designTokens.colors[color]).forEach(shade => {
        classes.push(`text-${color}-${shade}`)
      })
    }
  })

  return classes
}

// Responsive utilities
export const getBreakpoint = (size) => designTokens.breakpoints[size] || designTokens.breakpoints.md

// Animation utilities
export const createPulseAnimation = () => `
  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }
`

export const createBounceAnimation = () => `
  @keyframes bounce {
    0%, 20%, 53%, 80%, 100% {
      transform: translate3d(0,0,0);
    }
    40%, 43% {
      transform: translate3d(0, -30px, 0);
    }
    70% {
      transform: translate3d(0, -15px, 0);
    }
    90% {
      transform: translate3d(0, -4px, 0);
    }
  }
`

export default {
  getColor,
  getSpacing,
  getFontSize,
  getFontWeight,
  getLineHeight,
  getShadow,
  getBorderRadius,
  getTransition,
  getButtonStyles,
  getInputStyles,
  getCardStyles,
  applyTheme,
  generateColorClasses,
  getBreakpoint,
  createPulseAnimation,
  createBounceAnimation,
}