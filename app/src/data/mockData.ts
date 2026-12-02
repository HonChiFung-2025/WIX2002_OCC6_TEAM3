import type { User, Stall, Listing, Reservation } from '../types';

export const ADMIN_CREDENTIALS = {
  id: 'CampusBiteAdmin',
  password: 'cb123456',
} as const;

export const ADMIN_USER: User = {
  id: 'admin-campusbite',
  name: 'CampusBiteAdmin',
  email: 'admin@campusbite.um.edu.my',
  role: 'admin',
};

export const INITIAL_USERS: User[] = [ADMIN_USER];

export const INITIAL_STALLS: Stall[] = [];

export const INITIAL_LISTINGS: Listing[] = [];

export const INITIAL_RESERVATIONS: Reservation[] = [];
