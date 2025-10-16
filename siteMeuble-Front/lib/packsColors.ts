/**
 * Color constants for the packs section
 * Organized to match the website's theme and design system
 */

export const PACKS_COLORS = {
  // Primary brand colors (Yellow/Gold theme)
  primary: {
    main: '#FFD700', // Main brand yellow
    light: '#FFF2C7', // Light yellow for backgrounds
    dark: '#FFC107', // Darker yellow for hover states
    gradient: 'from-yellow-400 to-amber-500', // Gradient for buttons
    text: '#1a1a1a', // Dark text on yellow backgrounds
  },

  // Secondary colors
  secondary: {
    success: '#FFD700', // Success/savings color (yellow theme)
    successLight: '#FFF2C7', // Light yellow background
    successDark: '#FFC107', // Dark yellow for text
    red: '#EF4444', // Destructive/error color
    redLight: '#FEE2E2', // Light red background
    redDark: '#DC2626', // Dark red for text
  },

  // Neutral colors
  neutral: {
    white: '#FFFFFF',
    gray50: '#F9FAFB', // Background
    gray100: '#F3F4F6', // Light gray
    gray200: '#E5E7EB', // Border gray
    gray300: '#D1D5DB', // Input border
    gray400: '#9CA3AF', // Placeholder text
    gray500: '#6B7280', // Muted text
    gray600: '#4B5563', // Secondary text
    gray700: '#374151', // Body text
    gray800: '#1F2937', // Heading text
    gray900: '#111827', // Primary text
  },

  // Status colors
  status: {
    available: '#FFD700', // Yellow for available items
    unavailable: '#6B7280', // Gray for unavailable items
    discount: '#EF4444', // Red for discount badges
    savings: '#FFD700', // Yellow for savings
    warning: '#F59E0B', // Amber for warnings
  },

  // Card colors
  card: {
    background: '#FFFFFF',
    border: '#E5E7EB',
    shadow: 'rgba(0, 0, 0, 0.1)',
    shadowHover: 'rgba(0, 0, 0, 0.15)',
  },

  // Button colors
  button: {
    primary: {
      background: 'linear-gradient(135deg, #FFD700 0%, #FFC107 100%)',
      text: '#1a1a1a',
      hover: 'linear-gradient(135deg, #FFC107 0%, #FF9800 100%)',
    },
    secondary: {
      background: '#FFFFFF',
      text: '#374151',
      border: '#D1D5DB',
      hover: '#F9FAFB',
    },
    order: {
      background: '#FFFFFF',
      text: '#EF4444',
      border: '#EF4444',
      hover: '#FEE2E2',
    },
    disabled: {
      background: '#F3F4F6',
      text: '#9CA3AF',
    },
  },

  // Badge colors
  badge: {
    savings: {
      background: '#FFD700',
      text: '#1a1a1a',
    },
    discount: {
      background: '#EF4444',
      text: '#FFFFFF',
    },
    unavailable: {
      background: '#6B7280',
      text: '#FFFFFF',
    },
    available: {
      background: '#FFD700',
      text: '#1a1a1a',
    },
  },

  // Price colors
  price: {
    current: '#FFD700', // Yellow for current price
    original: '#6B7280', // Gray for crossed-out original price
    savings: '#FFD700', // Yellow for savings amount
    discount: '#EF4444', // Red for discount percentage
  },

  // Feature colors
  features: {
    icon: '#FFD700', // Yellow for star icons
    text: '#374151', // Dark gray for feature text
  },

  // Delivery company colors
  delivery: {
    background: '#F9FAFB',
    border: '#E5E7EB',
    text: '#374151',
    icon: '#6B7280',
  },
} as const

// Tailwind class mappings for easy usage
export const PACKS_TW_CLASSES = {
  // Backgrounds
  bgPrimary: 'bg-yellow-400',
  bgPrimaryLight: 'bg-yellow-50',
  bgSecondary: 'bg-yellow-400',
  bgSecondaryLight: 'bg-yellow-50',
  bgCard: 'bg-white',
  bgPage: 'bg-gray-50',

  // Text colors
  textPrimary: 'text-yellow-600',
  textSecondary: 'text-yellow-600',
  textNeutral: 'text-gray-700',
  textHeading: 'text-gray-900',
  textMuted: 'text-gray-500',

  // Border colors
  borderPrimary: 'border-yellow-400',
  borderSecondary: 'border-yellow-200',
  borderNeutral: 'border-gray-200',

  // Shadow colors
  shadowCard: 'shadow-lg',
  shadowCardHover: 'shadow-2xl',

  // Button classes
  btnPrimary: 'btn-primary',
  btnSecondary: 'btn-secondary',
  btnOrder: 'btn-order',
  btnDisabled: 'btn-disabled',

  // Badge classes
  badgeSavings: 'bg-yellow-400 text-black',
  badgeDiscount: 'bg-red-500 text-white',
  badgeUnavailable: 'bg-gray-500 text-white',
} as const
