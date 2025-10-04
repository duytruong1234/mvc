import React from 'react'
import { getColor, getBorderRadius, createPulseAnimation } from '../utils/designTokens'

// Inject pulse animation CSS
const pulseAnimation = createPulseAnimation()
const style = document.createElement('style')
style.textContent = pulseAnimation
document.head.appendChild(style)

const Skeleton = ({ className = '', variant = 'default' }) => {
  const skeletonColor = getColor('neutral.200')
  const skeletonColorLight = getColor('neutral.100')
  const borderRadius = getBorderRadius('xl')

  if (variant === 'product-card') {
    return (
      <div className={`bg-white rounded-xl shadow-lg overflow-hidden animate-pulse relative h-auto lg:h-[480px] flex flex-col ${className}`}>
        {/* Image skeleton */}
        <div className="relative overflow-hidden h-[200px] lg:h-[200px]">
          <div
            className="w-full h-full"
            style={{
              background: `linear-gradient(135deg, ${skeletonColorLight}, ${skeletonColor})`,
            }}
          ></div>
        </div>

        {/* Content skeleton */}
        <div className="p-4 flex flex-col flex-grow space-y-3">
          {/* Title skeleton */}
          <div
            className="h-4 rounded-lg"
            style={{
              background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
              borderRadius: getBorderRadius('lg')
            }}
          ></div>
          <div
            className="h-4 rounded-lg w-3/4"
            style={{
              background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
              borderRadius: getBorderRadius('lg')
            }}
          ></div>

          {/* Safety badges skeleton */}
          <div className="flex gap-1">
            <div
              className="h-3 rounded-full w-16"
              style={{
                background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                borderRadius: getBorderRadius('full')
              }}
            ></div>
            <div
              className="h-3 rounded-full w-12"
              style={{
                background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                borderRadius: getBorderRadius('full')
              }}
            ></div>
          </div>

          {/* Rating skeleton */}
          <div className="flex items-center gap-1">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="w-4 h-4 rounded"
                  style={{
                    background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                    borderRadius: getBorderRadius('base')
                  }}
                ></div>
              ))}
            </div>
            <div
              className="h-3 rounded w-8"
              style={{
                background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                borderRadius: getBorderRadius('base')
              }}
            ></div>
          </div>

          {/* Price and Stock skeleton */}
          <div className="flex items-center justify-between mt-auto">
            <div
              className="h-5 rounded-lg w-16"
              style={{
                background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                borderRadius: getBorderRadius('lg')
              }}
            ></div>
            <div
              className="h-4 rounded-full w-12"
              style={{
                background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                borderRadius: getBorderRadius('full')
              }}
            ></div>
          </div>
        </div>

        {/* Button skeleton */}
        <div className="px-4 pb-4 mt-auto">
          <div
            className="h-10 rounded-xl"
            style={{
              background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
              borderRadius: getBorderRadius('xl')
            }}
          ></div>
        </div>
      </div>
    )
  }

  if (variant === 'product-grid') {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 ${className}`}>
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className="bg-white shadow-lg overflow-hidden animate-pulse"
            style={{ borderRadius: borderRadius }}
          >
            {/* Image skeleton */}
            <div
              className="aspect-square"
              style={{
                background: `linear-gradient(135deg, ${skeletonColorLight}, ${skeletonColor})`,
              }}
            ></div>

            {/* Content skeleton */}
            <div className="p-4 space-y-3">
              {/* Title skeleton */}
              <div
                className="h-4"
                style={{
                  background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                  borderRadius: getBorderRadius('lg')
                }}
              ></div>
              <div
                className="h-4 w-3/4"
                style={{
                  background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                  borderRadius: getBorderRadius('lg')
                }}
              ></div>

              {/* Price skeleton */}
              <div className="flex justify-between items-center">
                <div
                  className="h-5 w-16"
                  style={{
                    background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                    borderRadius: getBorderRadius('lg')
                  }}
                ></div>
                <div
                  className="h-5 w-12"
                  style={{
                    background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                    borderRadius: getBorderRadius('lg')
                  }}
                ></div>
              </div>

              {/* Button skeleton */}
              <div
                className="h-10"
                style={{
                  background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                  borderRadius: borderRadius
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (variant === 'category') {
    return (
      <div
        className={`bg-white shadow-lg p-6 animate-pulse ${className}`}
        style={{ borderRadius: borderRadius }}
      >
        <div className="flex items-center space-x-4">
          <div
            className="w-16 h-16 rounded-xl"
            style={{
              background: `linear-gradient(135deg, ${skeletonColorLight}, ${skeletonColor})`,
              borderRadius: borderRadius
            }}
          ></div>
          <div className="flex-1 space-y-2">
            <div
              className="h-4 w-3/4"
              style={{
                background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                borderRadius: getBorderRadius('lg')
              }}
            ></div>
            <div
              className="h-3 w-1/2"
              style={{
                background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
                borderRadius: getBorderRadius('lg')
              }}
            ></div>
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'text') {
    return (
      <div className={`animate-pulse ${className}`}>
        <div
          className="h-4 mb-2"
          style={{
            background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
            borderRadius: getBorderRadius('lg')
          }}
        ></div>
        <div
          className="h-4 w-5/6"
          style={{
            background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
            borderRadius: getBorderRadius('lg')
          }}
        ></div>
      </div>
    )
  }

  // Default skeleton
  return (
    <div
      className={`animate-pulse ${className}`}
      style={{
        background: `linear-gradient(90deg, ${skeletonColorLight}, ${skeletonColor})`,
        borderRadius: getBorderRadius('lg')
      }}
    ></div>
  )
}

export default Skeleton