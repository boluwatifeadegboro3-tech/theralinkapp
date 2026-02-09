/**
 * Haptic feedback utilities for spiral interruption mode
 * Uses the Vibration API with graceful degradation
 */

export const haptics = {
  /**
   * Gentle pulse for breath-in sync
   * Pattern: short-pause-short
   */
  breatheIn: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]);
    }
  },

  /**
   * Softer pulse for breath-out sync
   * Pattern: light-pause-light
   */
  breatheOut: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([50, 30, 50]);
    }
  },

  /**
   * Strong single pulse for attention/interruption
   */
  interrupt: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([200]);
    }
  },

  /**
   * Strong burst pattern for spiral interrupt phase
   * Pattern: heavy-pause-heavy-pause-heavy
   */
  strongBurst: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([300, 100, 300, 100, 300]);
    }
  },

  /**
   * Success/completion pattern
   * Pattern: celebration rhythm
   */
  complete: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 100, 100, 100, 200]);
    }
  },

  /**
   * Gentle tap for transitions
   */
  tap: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([50]);
    }
  },

  /**
   * Check if haptics are supported
   */
  isSupported: () => 'vibrate' in navigator,
};
