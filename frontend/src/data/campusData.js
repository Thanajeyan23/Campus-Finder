/**
 * campusData.js — Static Campus Graph Data
 *
 * This mirrors the seed data used in the backend.
 * Used by the SVG map renderer to draw nodes and edges
 * without needing to fetch road positions from the API.
 *
 * SVG canvas size: 860 × 640 px
 */

export const BUILDINGS = [
  { id: 'library',        name: 'Library',        category: 'library',  svgX: 390, svgY: 280, isEmergencyExit: false },
  { id: 'cse-block',      name: 'CSE Block',       category: 'academic', svgX: 600, svgY: 170, isEmergencyExit: false },
  { id: 'ece-block',      name: 'ECE Block',       category: 'academic', svgX: 600, svgY: 310, isEmergencyExit: false },
  { id: 'mba-block',      name: 'MBA Block',       category: 'academic', svgX: 175, svgY: 185, isEmergencyExit: false },
  { id: 'hostel-a',       name: 'Hostel A',        category: 'hostel',   svgX: 110, svgY: 340, isEmergencyExit: false },
  { id: 'hostel-b',       name: 'Hostel B',        category: 'hostel',   svgX: 110, svgY: 460, isEmergencyExit: false },
  { id: 'main-canteen',   name: 'Main Canteen',    category: 'canteen',  svgX: 340, svgY: 430, isEmergencyExit: false },
  { id: 'atm',            name: 'ATM',             category: 'atm',      svgX: 490, svgY: 430, isEmergencyExit: false },
  { id: 'parking',        name: 'Parking',         category: 'parking',  svgX: 700, svgY: 430, isEmergencyExit: false },
  { id: 'medical-center', name: 'Medical Center',  category: 'medical',  svgX: 390, svgY: 100, isEmergencyExit: false },
  { id: 'main-gate',      name: 'Main Gate',       category: 'gate',     svgX: 390, svgY: 560, isEmergencyExit: false },
  { id: 'emergency-exit', name: 'Emergency Exit',  category: 'exit',     svgX: 740, svgY: 100, isEmergencyExit: true  },
];

export const ROADS = [
  { from: 'Library',      to: 'CSE Block',      distance: 120, wheelchairAccessible: true  },
  { from: 'Library',      to: 'MBA Block',       distance: 150, wheelchairAccessible: true  },
  { from: 'Library',      to: 'Medical Center',  distance: 100, wheelchairAccessible: true  },
  { from: 'Library',      to: 'Main Canteen',    distance: 130, wheelchairAccessible: true  },
  { from: 'Library',      to: 'Main Gate',       distance: 200, wheelchairAccessible: true  },
  { from: 'Library',      to: 'ATM',             distance: 160, wheelchairAccessible: true  },
  { from: 'CSE Block',    to: 'ECE Block',       distance: 100, wheelchairAccessible: true  },
  { from: 'CSE Block',    to: 'Emergency Exit',  distance: 180, wheelchairAccessible: false },
  { from: 'CSE Block',    to: 'ATM',             distance: 150, wheelchairAccessible: true  },
  { from: 'CSE Block',    to: 'Medical Center',  distance: 140, wheelchairAccessible: true  },
  { from: 'ECE Block',    to: 'ATM',             distance: 120, wheelchairAccessible: true  },
  { from: 'ECE Block',    to: 'Parking',         distance: 130, wheelchairAccessible: true  },
  { from: 'ECE Block',    to: 'Emergency Exit',  distance: 220, wheelchairAccessible: false },
  { from: 'MBA Block',    to: 'Hostel A',        distance: 120, wheelchairAccessible: true  },
  { from: 'MBA Block',    to: 'Medical Center',  distance: 100, wheelchairAccessible: true  },
  { from: 'Hostel A',     to: 'Hostel B',        distance:  80, wheelchairAccessible: true  },
  { from: 'Hostel A',     to: 'ATM',             distance:  90, wheelchairAccessible: true  },
  { from: 'Hostel A',     to: 'Main Canteen',    distance: 110, wheelchairAccessible: true  },
  { from: 'Hostel B',     to: 'Main Gate',       distance: 100, wheelchairAccessible: true  },
  { from: 'Hostel B',     to: 'Main Canteen',    distance: 120, wheelchairAccessible: true  },
  { from: 'Main Canteen', to: 'ATM',             distance:  80, wheelchairAccessible: true  },
  { from: 'Main Canteen', to: 'Main Gate',       distance: 120, wheelchairAccessible: true  },
  { from: 'ATM',          to: 'Parking',         distance:  60, wheelchairAccessible: true  },
  { from: 'Parking',      to: 'Emergency Exit',  distance: 200, wheelchairAccessible: false },
  { from: 'Medical Center', to: 'Emergency Exit', distance: 150, wheelchairAccessible: true },
];

/** Category → display icon mapping */
export const CATEGORY_ICONS = {
  library:  '📚',
  academic: '🏛️',
  hostel:   '🏠',
  canteen:  '🍽️',
  atm:      '🏧',
  parking:  '🅿️',
  medical:  '🏥',
  gate:     '🚪',
  exit:     '🚨',
  lab:      '🔬',
  admin:    '🏢',
};

/** Category → Tailwind colour class for node colouring */
export const CATEGORY_COLORS = {
  library:  '#818cf8',
  academic: '#34d399',
  hostel:   '#f59e0b',
  canteen:  '#f97316',
  atm:      '#06b6d4',
  parking:  '#8b5cf6',
  medical:  '#ef4444',
  gate:     '#6b7280',
  exit:     '#ff0000',
  lab:      '#10b981',
  admin:    '#3b82f6',
};
