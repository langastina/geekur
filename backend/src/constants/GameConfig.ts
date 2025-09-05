export const GAME_CONFIG = {
  BINGO: {
    BOARD_SIZE: 5,
    NUMBER_RANGE: { min: 1, max: 75 },
    NUMBERS_PER_ROW: 5,
    FREE_SPACE: true
  },
  WHEEL: {
    SLOTS: 12,
    SPIN_DURATION: 3000, // 3 seconds
    DECELERATION_RATE: 0.95,
    MIN_SPIN_TIME: 2000,
    MAX_SPIN_TIME: 5000
  },
  MULTIPLIERS: {
    ROUND_1: 3,
    ROUND_2: 2,
    ROUND_3: 1
  },
  MAX_ROUNDS: 3,
  SPECIAL_PRIZES: {
    YELLOW_LEYPURIN: {
      id: 'yellow-leypurin',
      name: 'Yellow Leypurin',
      value: 100000,
      type: 'leypurin' as const,
      color: 'yellow' as const
    },
    RED_LEYPURIN: {
      id: 'red-leypurin',
      name: 'Red Leypurin',
      value: 50000,
      type: 'leypurin' as const,
      color: 'red' as const
    },
    BLUE_LEYPURIN: {
      id: 'blue-leypurin',
      name: 'Blue Leypurin',
      value: 25000,
      type: 'leypurin' as const,
      color: 'blue' as const
    }
  },
  REGULAR_PRIZES: [
    { id: 'prize-1000', name: '1,000', value: 1000, type: 'regular' as const },
    { id: 'prize-2000', name: '2,000', value: 2000, type: 'regular' as const },
    { id: 'prize-5000', name: '5,000', value: 5000, type: 'regular' as const },
    { id: 'prize-10000', name: '10,000', value: 10000, type: 'regular' as const },
    { id: 'prize-15000', name: '15,000', value: 15000, type: 'regular' as const },
    { id: 'prize-20000', name: '20,000', value: 20000, type: 'regular' as const },
    { id: 'prize-25000', name: '25,000', value: 25000, type: 'regular' as const },
    { id: 'prize-30000', name: '30,000', value: 30000, type: 'regular' as const },
    { id: 'prize-50000', name: '50,000', value: 50000, type: 'regular' as const }
  ]
} as const;

export const FLOWCORE_CONFIG = {
  TENANT_ID: '33a5c1cf-667b-438d-b500-9f277fe3558c',
  DATA_CORE_NAME: 'geekur-games',
  FLOW_TYPE_NAME: 'game-sessions',
  EVENT_TYPE_NAME: 'game-events'
} as const;
