/**
 * Demonstration bus and train services for RouteMate LK.
 *
 * These schedules are internally consistent sample records for the prototype.
 * They are NOT verified official Sri Lankan timetables and they are NOT live data.
 */

import { DATA_STATUS } from './transportStops.js'

export { DATA_STATUS }

function demoService(service) {
  return { ...service, dataStatus: DATA_STATUS }
}

export const transportServices = [
  // A. Colombo Fort to Kandy — two trains with different arrival times
  demoService({
    id: 'train-colombo-kandy-0500',
    serviceName: 'Main Line demonstration train (early)',
    transportMode: 'train',
    routeName: 'Main Line · Colombo Fort – Kandy',
    stops: [
      { stopId: 'colombo-fort', departureTime: '05:00', arrivalTime: null },
      { stopId: 'kandy', arrivalTime: '08:00', departureTime: null },
    ],
  }),
  demoService({
    id: 'train-colombo-kandy-0630',
    serviceName: 'Main Line demonstration train (morning)',
    transportMode: 'train',
    routeName: 'Main Line · Colombo Fort – Kandy',
    stops: [
      { stopId: 'colombo-fort', departureTime: '06:30', arrivalTime: null },
      { stopId: 'kandy', arrivalTime: '09:45', departureTime: null },
    ],
  }),
  demoService({
    id: 'train-colombo-kandy-0800',
    serviceName: 'Main Line demonstration train (later morning)',
    transportMode: 'train',
    routeName: 'Main Line · Colombo Fort – Kandy',
    stops: [
      { stopId: 'colombo-fort', departureTime: '08:00', arrivalTime: null },
      { stopId: 'kandy', arrivalTime: '10:50', departureTime: null },
    ],
  }),

  // A. Colombo Fort to Kandy — two buses with different arrival times
  demoService({
    id: 'bus-colombo-kandy-0645',
    serviceName: 'Route 1 demonstration bus (morning)',
    transportMode: 'bus',
    routeName: 'Route 1 · Colombo Fort – Kandy',
    stops: [
      { stopId: 'colombo-fort', departureTime: '06:45', arrivalTime: null },
      { stopId: 'kandy', arrivalTime: '10:30', departureTime: null },
    ],
  }),
  demoService({
    id: 'bus-colombo-kandy-0730',
    serviceName: 'Route 1 demonstration bus (later morning)',
    transportMode: 'bus',
    routeName: 'Route 1 · Colombo Fort – Kandy',
    stops: [
      { stopId: 'colombo-fort', departureTime: '07:30', arrivalTime: null },
      { stopId: 'kandy', arrivalTime: '11:15', departureTime: null },
    ],
  }),

  // B. Kandy to Ella — train and bus, with a tight train used to test the 15-minute rule
  demoService({
    id: 'train-kandy-ella-0955',
    serviceName: 'Main Line demonstration train (tight Kandy connection)',
    transportMode: 'train',
    routeName: 'Main Line · Kandy – Ella',
    stops: [
      { stopId: 'kandy', departureTime: '09:55', arrivalTime: null },
      { stopId: 'nanu-oya', arrivalTime: '12:40', departureTime: '12:50' },
      { stopId: 'ella', arrivalTime: '14:20', departureTime: null },
    ],
  }),
  demoService({
    id: 'train-kandy-ella-1015',
    serviceName: 'Main Line demonstration train (Kandy – Ella morning)',
    transportMode: 'train',
    routeName: 'Main Line · Kandy – Ella',
    stops: [
      { stopId: 'kandy', departureTime: '10:15', arrivalTime: null },
      { stopId: 'nanu-oya', arrivalTime: '13:00', departureTime: '13:10' },
      { stopId: 'ella', arrivalTime: '15:00', departureTime: null },
    ],
  }),
  demoService({
    id: 'train-kandy-ella-1115',
    serviceName: 'Main Line demonstration train (Kandy – Ella later)',
    transportMode: 'train',
    routeName: 'Main Line · Kandy – Ella',
    stops: [
      { stopId: 'kandy', departureTime: '11:15', arrivalTime: null },
      { stopId: 'ella', arrivalTime: '16:00', departureTime: null },
    ],
  }),
  demoService({
    id: 'bus-kandy-ella-1130',
    serviceName: 'Hill-country demonstration bus (Kandy – Ella)',
    transportMode: 'bus',
    routeName: 'Route 31 · Kandy – Ella',
    stops: [
      { stopId: 'kandy', departureTime: '11:30', arrivalTime: null },
      { stopId: 'ella', arrivalTime: '17:00', departureTime: null },
    ],
  }),

  // Slow direct Colombo Fort to Ella — used so fastest vs fewest-transfers ranking can differ
  demoService({
    id: 'train-colombo-ella-0600',
    serviceName: 'Main Line demonstration train (slow Colombo Fort – Ella)',
    transportMode: 'train',
    routeName: 'Main Line · Colombo Fort – Ella',
    stops: [
      { stopId: 'colombo-fort', departureTime: '06:00', arrivalTime: null },
      { stopId: 'kandy', arrivalTime: '09:20', departureTime: '09:30' },
      { stopId: 'nanu-oya', arrivalTime: '13:40', departureTime: '13:50' },
      { stopId: 'ella', arrivalTime: '16:00', departureTime: null },
    ],
  }),

  // C. Colombo Fort to Galle — demonstration trains
  demoService({
    id: 'train-colombo-galle-0700',
    serviceName: 'Coast Line demonstration train (morning)',
    transportMode: 'train',
    routeName: 'Coast Line · Colombo Fort – Galle',
    stops: [
      { stopId: 'colombo-fort', departureTime: '07:00', arrivalTime: null },
      { stopId: 'galle', arrivalTime: '09:30', departureTime: null },
    ],
  }),
  demoService({
    id: 'train-colombo-galle-0900',
    serviceName: 'Coast Line demonstration train (later morning)',
    transportMode: 'train',
    routeName: 'Coast Line · Colombo Fort – Galle',
    stops: [
      { stopId: 'colombo-fort', departureTime: '09:00', arrivalTime: null },
      { stopId: 'galle', arrivalTime: '11:20', departureTime: null },
    ],
  }),

  // D. Galle to Matara — connects to the Colombo–Galle trains
  demoService({
    id: 'train-galle-matara-0950',
    serviceName: 'Coast Line demonstration train (Galle – Matara morning)',
    transportMode: 'train',
    routeName: 'Coast Line · Galle – Matara',
    stops: [
      { stopId: 'galle', departureTime: '09:50', arrivalTime: null },
      { stopId: 'matara', arrivalTime: '10:50', departureTime: null },
    ],
  }),
  demoService({
    id: 'train-galle-matara-1145',
    serviceName: 'Coast Line demonstration train (Galle – Matara later)',
    transportMode: 'train',
    routeName: 'Coast Line · Galle – Matara',
    stops: [
      { stopId: 'galle', departureTime: '11:45', arrivalTime: null },
      { stopId: 'matara', arrivalTime: '12:40', departureTime: null },
    ],
  }),

  // E. Kurunegala to Dambulla
  demoService({
    id: 'bus-kurunegala-dambulla-0700',
    serviceName: 'Route 15 demonstration bus (Kurunegala – Dambulla)',
    transportMode: 'bus',
    routeName: 'Route 15 · Kurunegala – Dambulla',
    stops: [
      { stopId: 'kurunegala', departureTime: '07:00', arrivalTime: null },
      { stopId: 'dambulla', arrivalTime: '08:30', departureTime: null },
    ],
  }),

  // F. Dambulla to Polonnaruwa — one usable connection and one tight connection
  demoService({
    id: 'bus-dambulla-polonnaruwa-0840',
    serviceName: 'Route 15 demonstration bus (tight Dambulla connection)',
    transportMode: 'bus',
    routeName: 'Route 15 · Dambulla – Polonnaruwa',
    stops: [
      { stopId: 'dambulla', departureTime: '08:40', arrivalTime: null },
      { stopId: 'polonnaruwa', arrivalTime: '10:10', departureTime: null },
    ],
  }),
  demoService({
    id: 'bus-dambulla-polonnaruwa-0850',
    serviceName: 'Route 15 demonstration bus (Dambulla – Polonnaruwa)',
    transportMode: 'bus',
    routeName: 'Route 15 · Dambulla – Polonnaruwa',
    stops: [
      { stopId: 'dambulla', departureTime: '08:50', arrivalTime: null },
      { stopId: 'polonnaruwa', arrivalTime: '10:20', departureTime: null },
    ],
  }),

  // G. Anuradhapura to Jaffna
  demoService({
    id: 'train-anuradhapura-jaffna-0800',
    serviceName: 'Northern Line demonstration train',
    transportMode: 'train',
    routeName: 'Northern Line · Anuradhapura – Jaffna',
    stops: [
      { stopId: 'anuradhapura', departureTime: '08:00', arrivalTime: null },
      { stopId: 'jaffna', arrivalTime: '13:30', departureTime: null },
    ],
  }),

  // Extra demonstration services so every listed corridor can open a real result.
  // These are still sample records, not an official timetable.
  demoService({
    id: 'bus-colombo-polonnaruwa-0600',
    serviceName: 'Route 15 demonstration bus (Colombo Fort – Polonnaruwa)',
    transportMode: 'bus',
    routeName: 'Route 15 · Colombo Fort – Polonnaruwa',
    stops: [
      { stopId: 'colombo-fort', departureTime: '06:00', arrivalTime: null },
      { stopId: 'kurunegala', arrivalTime: '07:30', departureTime: '07:40' },
      { stopId: 'dambulla', arrivalTime: '09:00', departureTime: '09:10' },
      { stopId: 'polonnaruwa', arrivalTime: '10:50', departureTime: null },
    ],
  }),
  demoService({
    id: 'bus-colombo-galle-0730',
    serviceName: 'Route 2 demonstration bus (Colombo Fort – Galle)',
    transportMode: 'bus',
    routeName: 'Route 2 · Colombo Fort – Galle',
    stops: [
      { stopId: 'colombo-fort', departureTime: '07:30', arrivalTime: null },
      { stopId: 'galle', arrivalTime: '10:15', departureTime: null },
    ],
  }),
  demoService({
    id: 'bus-galle-matara-1045',
    serviceName: 'Route 2 demonstration bus (Galle – Matara)',
    transportMode: 'bus',
    routeName: 'Route 2 · Galle – Matara',
    stops: [
      { stopId: 'galle', departureTime: '10:45', arrivalTime: null },
      { stopId: 'matara', arrivalTime: '11:40', departureTime: null },
    ],
  }),
  demoService({
    id: 'bus-colombo-anuradhapura-0500',
    serviceName: 'Route 4 demonstration bus (Colombo Fort – Anuradhapura)',
    transportMode: 'bus',
    routeName: 'Route 4 · Colombo Fort – Anuradhapura',
    stops: [
      { stopId: 'colombo-fort', departureTime: '05:00', arrivalTime: null },
      { stopId: 'anuradhapura', arrivalTime: '09:30', departureTime: null },
    ],
  }),
  demoService({
    id: 'bus-anuradhapura-jaffna-1000',
    serviceName: 'Route 4 demonstration bus (Anuradhapura – Jaffna)',
    transportMode: 'bus',
    routeName: 'Route 4 · Anuradhapura – Jaffna',
    stops: [
      { stopId: 'anuradhapura', departureTime: '10:00', arrivalTime: null },
      { stopId: 'jaffna', arrivalTime: '15:00', departureTime: null },
    ],
  }),
  demoService({
    id: 'bus-colombo-trincomalee-0545',
    serviceName: 'Route 49 demonstration bus (Colombo Fort – Trincomalee)',
    transportMode: 'bus',
    routeName: 'Route 49 · Colombo Fort – Trincomalee',
    stops: [
      { stopId: 'colombo-fort', departureTime: '05:45', arrivalTime: null },
      { stopId: 'trincomalee', arrivalTime: '11:30', departureTime: null },
    ],
  }),
  demoService({
    id: 'bus-polonnaruwa-batticaloa-1130',
    serviceName: 'Route 49 demonstration bus (Polonnaruwa – Batticaloa)',
    transportMode: 'bus',
    routeName: 'Route 49 · Polonnaruwa – Batticaloa',
    stops: [
      { stopId: 'polonnaruwa', departureTime: '11:30', arrivalTime: null },
      { stopId: 'batticaloa', arrivalTime: '14:00', departureTime: null },
    ],
  }),
  demoService({
    id: 'bus-batticaloa-polonnaruwa-0700',
    serviceName: 'Route 49 demonstration bus (Batticaloa – Polonnaruwa)',
    transportMode: 'bus',
    routeName: 'Route 49 · Batticaloa – Polonnaruwa',
    stops: [
      { stopId: 'batticaloa', departureTime: '07:00', arrivalTime: null },
      { stopId: 'polonnaruwa', arrivalTime: '09:20', departureTime: null },
    ],
  }),
  demoService({
    id: 'train-ella-badulla-1620',
    serviceName: 'Main Line demonstration train (Ella – Badulla)',
    transportMode: 'train',
    routeName: 'Main Line · Ella – Badulla',
    stops: [
      { stopId: 'ella', departureTime: '16:20', arrivalTime: null },
      { stopId: 'badulla', arrivalTime: '17:15', departureTime: null },
    ],
  }),
]
