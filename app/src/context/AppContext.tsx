import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { User, Stall, Listing, Reservation, ImpactStats } from '../types';
import {
  ADMIN_CREDENTIALS,
  ADMIN_USER,
  INITIAL_USERS,
  INITIAL_STALLS,
  INITIAL_LISTINGS,
  INITIAL_RESERVATIONS,
} from '../data/mockData';
import confetti from 'canvas-confetti';

interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  timestamp: string;
}

export interface StallProfileInput {
  name: string;
  location: string;
  building: string;
  closingTime: string;
  pickupInstructions: string;
  category: string;
  contactNumber: string;
}

export interface ListingInput {
  item: string;
  description: string;
  category: Listing['category'];
  dietaryTags: Listing['dietaryTags'];
  originalPrice: number;
  discountedPrice: number;
  quantityTotal: number;
  pickupWindowHours: number;
  photo: string;
}

interface AppContextType {
  currentUser: User;
  isAuthenticated: boolean;
  users: User[];
  stalls: Stall[];
  listings: Listing[];
  reservations: Reservation[];
  notifications: AppNotification[];
  requestStudentOtp: (email: string) => { success: boolean; message: string; demoCode?: string };
  verifyStudentOtp: (email: string, code: string) => { success: boolean; message: string };
  signInStallOwner: (email: string, stallId: string) => { success: boolean; message: string };
  createStallAndSignIn: (email: string, stallName: string) => { success: boolean; message: string };
  signInAdmin: (adminId: string, password: string) => { success: boolean; message: string };
  logout: () => void;
  // Student Actions
  reserveListing: (listingId: string, quantity: number) => { success: boolean; message: string; reservation?: Reservation };
  cancelReservation: (reservationId: string) => { success: boolean; message: string };
  submitFeedback: (reservationId: string, rating: number, comment: string) => void;

  // Stall Owner Actions
  createListing: (data: ListingInput) => { success: boolean; message: string };
  updateListing: (listingId: string, updates: Partial<ListingInput> & { quantityLeft?: number }) => { success: boolean; message: string };
  cancelListing: (listingId: string) => { success: boolean; message: string };
  repostListing: (previousListingId: string, newQuantity?: number, pickupHours?: number) => { success: boolean; message: string };
  confirmPickup: (codeOrQr: string) => { success: boolean; message: string; reservation?: Reservation };
  updateStallProfile: (stallId: string, updates: Partial<Stall>) => void;
  createStallProfile: (data: StallProfileInput) => { success: boolean; message: string };

  // Admin Actions
  approveStall: (stallId: string, approve: boolean) => void;

  // Impact and Export
  impactStats: ImpactStats;
  exportImpactCsv: () => void;
  resetAllData: () => void;
  removeNotification: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USERS: 'cb_users_v2',
  STALLS: 'cb_stalls_v2',
  LISTINGS: 'cb_listings_v2',
  RESERVATIONS: 'cb_reservations_v2',
  CURRENT_USER_ID: 'cb_authenticated_user_id_v3',
};

const UM_EMAIL_REGEX = /^[^\s@]+@(siswa\.)?um\.edu\.my$/i;
const SISWA_EMAIL_REGEX = /^[^\s@]+@siswa\.um\.edu\.my$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidUmEmail = (email: string) => UM_EMAIL_REGEX.test(email.trim());

const extractVerificationCode = (input: string) => {
  const trimmed = input.trim().toUpperCase();
  if (trimmed.startsWith('CAMPUSBITE:')) {
    const parts = trimmed.split(':');
    return (parts[1] || trimmed).trim();
  }
  return trimmed;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    const storedUsers: User[] = saved ? JSON.parse(saved) : INITIAL_USERS;
    return [...storedUsers.filter((user) => user.role !== 'admin'), ADMIN_USER];
  });

  const [stalls, setStalls] = useState<Stall[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STALLS);
    return saved ? JSON.parse(saved) : INITIAL_STALLS;
  });

  const [listings, setListings] = useState<Listing[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LISTINGS);
    return saved ? JSON.parse(saved) : INITIAL_LISTINGS;
  });

  const [reservations, setReservations] = useState<Reservation[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RESERVATIONS);
    return saved ? JSON.parse(saved) : INITIAL_RESERVATIONS;
  });

  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID)
  );
  const [pendingStudentOtp, setPendingStudentOtp] = useState<{
    email: string;
    code: string;
    expiresAt: number;
  } | null>(null);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STALLS, JSON.stringify(stalls));
  }, [stalls]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, currentUserId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    }
  }, [currentUserId]);

  // Cross-tab live synchronization when testing multiple roles side-by-side
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.CURRENT_USER_ID) {
        setCurrentUserId(e.newValue);
        return;
      }
      if (!e.newValue) return;
      try {
        if (e.key === STORAGE_KEYS.USERS) setUsers(JSON.parse(e.newValue));
        if (e.key === STORAGE_KEYS.STALLS) setStalls(JSON.parse(e.newValue));
        if (e.key === STORAGE_KEYS.LISTINGS) setListings(JSON.parse(e.newValue));
        if (e.key === STORAGE_KEYS.RESERVATIONS) setReservations(JSON.parse(e.newValue));
      } catch {
        // Ignore malformed storage updates
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Automatically transition expired listings & unclaimed reservations when pickup window ends
  const syncExpirations = useCallback(() => {
    const now = Date.now();
    setListings((prev) => {
      let changed = false;
      const next = prev.map((l) => {
        if (l.status === 'active' && new Date(l.pickupWindowEnd).getTime() <= now) {
          changed = true;
          return { ...l, status: 'expired' as const };
        }
        return l;
      });
      return changed ? next : prev;
    });

    setReservations((prev) => {
      let changed = false;
      const next = prev.map((r) => {
        if (r.status === 'reserved' && new Date(r.pickupDeadline).getTime() <= now) {
          changed = true;
          return { ...r, status: 'expired' as const };
        }
        return r;
      });
      return changed ? next : prev;
    });
  }, []);

  useEffect(() => {
    syncExpirations();
    const timer = setInterval(syncExpirations, 10000);
    return () => clearInterval(timer);
  }, [syncExpirations]);

  const currentUser = useMemo(() => {
    const found = users.find((u) => u.id === currentUserId);
    return found || users[0] || ADMIN_USER;
  }, [users, currentUserId]);
  const isAuthenticated = currentUserId !== null && users.some((user) => user.id === currentUserId);

  const getOwnerStall = useCallback(
    (user: User) => {
      return stalls.find((s) => s.id === user.stallId || s.ownerId === user.id);
    },
    [stalls]
  );

  const addNotification = (title: string, message: string, type: AppNotification['type'] = 'info') => {
    const id = `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setNotifications((prev) => [{ id, title, message, type, timestamp: new Date().toLocaleTimeString() }, ...prev.slice(0, 4)]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 5000);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const requestStudentOtp = (email: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!SISWA_EMAIL_REGEX.test(normalizedEmail)) {
      return { success: false, message: 'Enter your valid siswamail address (@siswa.um.edu.my).' };
    }

    const randomBytes = new Uint32Array(1);
    window.crypto.getRandomValues(randomBytes);
    const code = String(randomBytes[0] % 1000000).padStart(6, '0');
    setPendingStudentOtp({ email: normalizedEmail, code, expiresAt: Date.now() + 5 * 60 * 1000 });
    return {
      success: true,
      message: 'Demo mode: email delivery is not configured. Use the one-time code shown here.',
      demoCode: code,
    };
  };

  const verifyStudentOtp = (email: string, code: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (
      !pendingStudentOtp ||
      pendingStudentOtp.email !== normalizedEmail ||
      pendingStudentOtp.expiresAt < Date.now() ||
      pendingStudentOtp.code !== code.trim()
    ) {
      setPendingStudentOtp(null);
      return { success: false, message: 'The code is incorrect or expired. Request a new code and try again.' };
    }

    let student = users.find(
      (user) => user.role === 'student' && user.email.toLowerCase() === normalizedEmail
    );
    if (!student) {
      const newStudent: User = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: normalizedEmail.split('@')[0],
        email: normalizedEmail,
        role: 'student',
      };
      student = newStudent;
      setUsers((previous) => [...previous, newStudent]);
    }

    setCurrentUserId(student.id);
    setPendingStudentOtp(null);
    addNotification('Logged In', `Signed in as ${student.name}.`, 'success');
    return { success: true, message: 'Signed in successfully.' };
  };

  const signInStallOwner = (email: string, stallId: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return { success: false, message: 'Enter a valid email address.' };
    }

    const owner = users.find(
      (user) => user.role === 'stall_owner' && user.email.toLowerCase() === normalizedEmail
    );
    const stall = owner
      ? stalls.find(
          (item) =>
            item.id === stallId &&
            (item.ownerId === owner.id || item.id === owner.stallId)
        )
      : undefined;
    if (!owner || !stall) {
      return { success: false, message: 'That stall is not linked to this owner email.' };
    }

    setUsers((previous) =>
      previous.map((user) => (user.id === owner.id ? { ...user, stallId: stall.id } : user))
    );
    setCurrentUserId(owner.id);
    addNotification('Logged In', `Signed in to ${stall.name}.`, 'success');
    return { success: true, message: 'Signed in successfully.' };
  };

  const createStallAndSignIn = (email: string, stallName: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedStallName = stallName.trim();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return { success: false, message: 'Enter a valid email address.' };
    }
    if (!normalizedStallName) {
      return { success: false, message: 'Enter a stall name.' };
    }

    const existingOwner = users.find(
      (user) => user.role === 'stall_owner' && user.email.toLowerCase() === normalizedEmail
    );
    const owner: User = existingOwner || {
      id: `owner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: normalizedStallName,
      email: normalizedEmail,
      role: 'stall_owner',
    };
    const stallId = `stall-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const stall: Stall = {
      id: stallId,
      ownerId: owner.id,
      name: normalizedStallName,
      location: 'UM Campus',
      building: 'UM Campus',
      closingTime: '20:30',
      pickupInstructions: 'Show your CampusBite code/QR at the counter.',
      approved: false,
      avatar: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=80',
      category: 'Cafeteria Surplus',
      rating: 5,
      reviewCount: 0,
      contactNumber: '',
    };

    setUsers((previous) =>
      existingOwner
        ? previous.map((user) =>
            user.id === owner.id ? { ...user, stallId } : user
          )
        : [...previous, { ...owner, stallId }]
    );
    setStalls((previous) => [stall, ...previous]);
    setCurrentUserId(owner.id);
    addNotification('Stall Created', `${normalizedStallName} was added and is pending approval.`, 'success');
    return { success: true, message: 'Stall created and signed in successfully.' };
  };

  const signInAdmin = (adminId: string, password: string) => {
    if (adminId !== ADMIN_CREDENTIALS.id || password !== ADMIN_CREDENTIALS.password) {
      return { success: false, message: 'The Admin ID or password is incorrect.' };
    }

    if (!users.some((user) => user.id === ADMIN_USER.id)) {
      setUsers((previous) => [...previous, ADMIN_USER]);
    }
    setCurrentUserId(ADMIN_USER.id);
    addNotification('Logged In', 'Signed in as CampusBite Admin.', 'success');
    return { success: true, message: 'Signed in successfully.' };
  };

  const logout = () => {
    setCurrentUserId(null);
    setPendingStudentOtp(null);
    addNotification('Logged Out', 'You have been signed out.', 'info');
  };

  // Student Reserve Action (Atomic deduction to prevent race conditions & overselling)
  const reserveListing = (listingId: string, quantity: number) => {
    if (currentUser.role !== 'student') {
      return { success: false, message: 'Only students can reserve meals. Please log in with a student account.' };
    }

    if (!isValidUmEmail(currentUser.email)) {
      return { success: false, message: 'Reserving requires a valid UM email (@siswa.um.edu.my or @um.edu.my).' };
    }

    const targetListing = listings.find((l) => l.id === listingId);
    if (!targetListing) {
      return { success: false, message: 'Item listing not found.' };
    }

    if (new Date(targetListing.pickupWindowEnd).getTime() <= Date.now()) {
      setListings((prev) => prev.map((l) => (l.id === listingId ? { ...l, status: 'expired' } : l)));
      return { success: false, message: 'The pickup window for this item has ended.' };
    }

    if (targetListing.status !== 'active') {
      return { success: false, message: 'This item is no longer available for reservation.' };
    }

    if (quantity < 1 || quantity > 2) {
      return { success: false, message: 'You can reserve 1 to 2 portions per order.' };
    }

    if (targetListing.quantityLeft < quantity) {
      return { success: false, message: `Only ${targetListing.quantityLeft} meal(s) remaining!` };
    }

    const updatedLeft = targetListing.quantityLeft - quantity;
    const newStatus: Listing['status'] = updatedLeft <= 0 ? 'sold_out' : 'active';

    setListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, quantityLeft: updatedLeft, status: newStatus } : l))
    );

    const codeNumber = Math.floor(1000 + Math.random() * 9000);
    const code = `CB-${codeNumber}`;

    const newReservation: Reservation = {
      id: `res-${Date.now()}`,
      listingId: targetListing.id,
      studentId: currentUser.id,
      studentName: currentUser.name,
      studentEmail: currentUser.email,
      stallId: targetListing.stallId,
      stallName: targetListing.stallName,
      stallLocation: targetListing.stallLocation,
      item: targetListing.item,
      quantity,
      unitPrice: targetListing.discountedPrice,
      totalPrice: targetListing.discountedPrice * quantity,
      code,
      status: 'reserved',
      pickupDeadline: targetListing.pickupWindowEnd,
      createdAt: new Date().toISOString(),
    };

    setReservations((prev) => [newReservation, ...prev]);

    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#10B981', '#34D399', '#059669', '#FBBF24'],
      });
    } catch {
      // safe fallback
    }

    addNotification(
      'Meal Reserved!',
      `Show code ${code} at ${targetListing.stallName} to collect & pay RM${newReservation.totalPrice.toFixed(2)}.`,
      'success'
    );

    return { success: true, message: 'Reservation confirmed!', reservation: newReservation };
  };

  // Student Cancel Reservation (Restores inventory atomically before cutoff)
  const cancelReservation = (reservationId: string) => {
    const res = reservations.find((r) => r.id === reservationId);
    if (!res) return { success: false, message: 'Reservation not found.' };

    if (res.status !== 'reserved') {
      return { success: false, message: `Cannot cancel a reservation with status: ${res.status}` };
    }

    if (new Date(res.pickupDeadline).getTime() <= Date.now()) {
      setReservations((prev) => prev.map((r) => (r.id === reservationId ? { ...r, status: 'expired' } : r)));
      addNotification('Pickup Window Ended', 'This reservation has expired and can no longer be cancelled.', 'warning');
      return { success: false, message: 'Pickup window has already ended.' };
    }

    setListings((prev) =>
      prev.map((l) => {
        if (l.id === res.listingId && l.status !== 'cancelled' && l.status !== 'expired') {
          const restoredQty = l.quantityLeft + res.quantity;
          return {
            ...l,
            quantityLeft: restoredQty,
            status: l.status === 'sold_out' && restoredQty > 0 ? 'active' : l.status,
          };
        }
        return l;
      })
    );

    setReservations((prev) =>
      prev.map((r) => (r.id === reservationId ? { ...r, status: 'cancelled' } : r))
    );

    addNotification('Reservation Cancelled', `Restored ${res.quantity} item(s) to inventory.`, 'info');
    return { success: true, message: 'Reservation has been cancelled.' };
  };

  // Student Feedback Rating
  const submitFeedback = (reservationId: string, rating: number, comment: string) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              feedback: {
                rating,
                comment,
                createdAt: new Date().toISOString(),
              },
            }
          : r
      )
    );
    addNotification('Thank You!', 'Your feedback helps improve campus sustainability.', 'success');
  };

  // Stall Post New Leftovers Listing (<30 seconds)
  const createListing = (data: ListingInput) => {
    const userStall = getOwnerStall(currentUser);
    if (!userStall) {
      return { success: false, message: 'Please set up your stall profile first.' };
    }
    if (!userStall.approved) {
      return { success: false, message: 'Your stall must be approved by an Admin before posting.' };
    }

    const now = new Date();
    const end = new Date(now.getTime() + data.pickupWindowHours * 60 * 60 * 1000);

    const newListing: Listing = {
      id: `list-${Date.now()}`,
      stallId: userStall.id,
      stallName: userStall.name,
      stallLocation: userStall.location,
      item: data.item,
      description: data.description,
      category: data.category,
      dietaryTags: data.dietaryTags,
      originalPrice: data.originalPrice,
      discountedPrice: data.discountedPrice,
      quantityTotal: data.quantityTotal,
      quantityLeft: data.quantityTotal,
      pickupWindowStart: now.toISOString(),
      pickupWindowEnd: end.toISOString(),
      status: 'active',
      photo: data.photo || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
      createdAt: now.toISOString(),
    };

    setListings((prev) => [newListing, ...prev]);
    addNotification('New Listing Active', `${data.item} is now visible to students!`, 'success');
    return { success: true, message: 'Listing posted successfully!' };
  };

  // Stall Edit Existing Listing
  const updateListing = (listingId: string, updates: Partial<ListingInput> & { quantityLeft?: number }) => {
    const userStall = getOwnerStall(currentUser);
    const target = listings.find((l) => l.id === listingId);
    if (!target) return { success: false, message: 'Listing not found.' };
    if (userStall && target.stallId !== userStall.id) {
      return { success: false, message: 'You can only edit your own stall listings.' };
    }

    setListings((prev) =>
      prev.map((l) => {
        if (l.id !== listingId) return l;
        const nextEnd = updates.pickupWindowHours
          ? new Date(Date.now() + updates.pickupWindowHours * 60 * 60 * 1000).toISOString()
          : l.pickupWindowEnd;
        const nextQtyLeft =
          typeof updates.quantityLeft === 'number'
            ? updates.quantityLeft
            : typeof updates.quantityTotal === 'number'
            ? Math.max(0, updates.quantityTotal - (l.quantityTotal - l.quantityLeft))
            : l.quantityLeft;
        const nextTotal = typeof updates.quantityTotal === 'number' ? updates.quantityTotal : l.quantityTotal;
        const nextStatus: Listing['status'] =
          l.status === 'cancelled'
            ? 'cancelled'
            : nextQtyLeft <= 0
            ? 'sold_out'
            : 'active';

        return {
          ...l,
          item: updates.item ?? l.item,
          description: updates.description ?? l.description,
          category: updates.category ?? l.category,
          dietaryTags: updates.dietaryTags ?? l.dietaryTags,
          originalPrice: updates.originalPrice ?? l.originalPrice,
          discountedPrice: updates.discountedPrice ?? l.discountedPrice,
          photo: updates.photo ?? l.photo,
          quantityTotal: nextTotal,
          quantityLeft: nextQtyLeft,
          pickupWindowEnd: nextEnd,
          status: nextStatus,
        };
      })
    );

    addNotification('Listing Updated', 'Changes to your leftover listing are now live.', 'success');
    return { success: true, message: 'Listing updated.' };
  };

  // Stall Close / Cancel Listing
  const cancelListing = (listingId: string) => {
    const userStall = getOwnerStall(currentUser);
    const target = listings.find((l) => l.id === listingId);
    if (!target) return { success: false, message: 'Listing not found.' };
    if (userStall && target.stallId !== userStall.id) {
      return { success: false, message: 'You can only close your own stall listings.' };
    }

    setListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, status: 'cancelled' } : l))
    );
    addNotification('Listing Closed', `"${target.item}" has been closed to new reservations.`, 'info');
    return { success: true, message: 'Listing closed.' };
  };

  // Stall "Repost Yesterday's Item" shortcut (<30 seconds)
  const repostListing = (previousListingId: string, newQuantity = 5, pickupHours = 2.5) => {
    const prev = listings.find((l) => l.id === previousListingId);
    if (!prev) return { success: false, message: 'Previous listing not found.' };

    const userStall = getOwnerStall(currentUser);
    if (userStall && !userStall.approved) {
      return { success: false, message: 'Your stall must be approved by an Admin before posting.' };
    }

    const now = new Date();
    const end = new Date(now.getTime() + pickupHours * 60 * 60 * 1000);

    const repostedListing: Listing = {
      ...prev,
      id: `list-${Date.now()}`,
      quantityTotal: newQuantity,
      quantityLeft: newQuantity,
      pickupWindowStart: now.toISOString(),
      pickupWindowEnd: end.toISOString(),
      status: 'active',
      createdAt: now.toISOString(),
    };

    setListings((prevList) => [repostedListing, ...prevList]);
    addNotification('Quick Repost Completed', `Reposted "${prev.item}" in under 10 seconds!`, 'success');
    return { success: true, message: 'Item reposted successfully.' };
  };

  // Stall Confirm Pickup & Collect Cash/QR
  const confirmPickup = (codeOrQr: string) => {
    const cleanCode = extractVerificationCode(codeOrQr);
    const found = reservations.find((r) => r.code.toUpperCase() === cleanCode);

    if (!found) {
      return { success: false, message: `No active reservation found with code "${cleanCode}". Please verify code.` };
    }

    if (found.status === 'picked_up') {
      return {
        success: false,
        message: `Code ${cleanCode} has already been claimed at ${new Date(found.pickedUpAt || '').toLocaleTimeString()}!`,
      };
    }

    if (found.status === 'cancelled') {
      return { success: false, message: `Reservation ${cleanCode} was cancelled by the student.` };
    }

    if (found.status === 'expired' || new Date(found.pickupDeadline).getTime() <= Date.now()) {
      return { success: false, message: `Pickup window for ${cleanCode} has expired.` };
    }

    const ownerStall = getOwnerStall(currentUser);
    if (currentUser.role === 'stall_owner' && ownerStall && found.stallId !== ownerStall.id) {
      return { success: false, message: `This reservation belongs to ${found.stallName}, not your stall!` };
    }

    const updatedReservation: Reservation = {
      ...found,
      status: 'picked_up',
      pickedUpAt: new Date().toISOString(),
    };

    setReservations((prev) => prev.map((r) => (r.id === found.id ? updatedReservation : r)));

    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10B981', '#3B82F6', '#F59E0B'],
      });
    } catch {}

    addNotification(
      'Pickup Verified!',
      `1 meal rescued! Collect RM${found.totalPrice.toFixed(2)} from ${found.studentName}.`,
      'success'
    );

    return { success: true, message: 'Pickup confirmed & recorded!', reservation: updatedReservation };
  };

  const updateStallProfile = (stallId: string, updates: Partial<Stall>) => {
    setStalls((prev) => prev.map((s) => (s.id === stallId ? { ...s, ...updates } : s)));
    // Keep stallName/stallLocation synced on active listings
    if (updates.name || updates.location) {
      setListings((prev) =>
        prev.map((l) =>
          l.stallId === stallId
            ? {
                ...l,
                stallName: updates.name ?? l.stallName,
                stallLocation: updates.location ?? l.stallLocation,
              }
            : l
        )
      );
    }
    addNotification('Stall Updated', 'Profile and operating details saved.', 'success');
  };

  const createStallProfile = (data: StallProfileInput) => {
    const newStallId = `stall-${Date.now()}`;
    const newStall: Stall = {
      id: newStallId,
      ownerId: currentUser.id,
      name: data.name,
      location: data.location,
      building: data.building,
      closingTime: data.closingTime,
      pickupInstructions: data.pickupInstructions,
      approved: false,
      avatar: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=80',
      category: data.category,
      rating: 5.0,
      reviewCount: 0,
      contactNumber: data.contactNumber,
    };

    setStalls((prev) => [newStall, ...prev]);
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, stallId: newStallId } : u)));
    addNotification('Stall Profile Created', `${data.name} submitted for Admin approval.`, 'success');
    return { success: true, message: 'Stall profile created and submitted for approval.' };
  };

  const approveStall = (stallId: string, approve: boolean) => {
    setStalls((prev) => prev.map((s) => (s.id === stallId ? { ...s, approved: approve } : s)));
    const targetStall = stalls.find((s) => s.id === stallId);
    addNotification(
      approve ? 'Stall Approved' : 'Stall Rejected',
      `${targetStall?.name || 'Stall'} has been ${approve ? 'approved to post leftovers' : 'marked as pending/rejected'}.`,
      approve ? 'success' : 'warning'
    );
  };

  // Real-time Impact Calculations
  const impactStats = useMemo<ImpactStats>(() => {
    const pickedUpReservations = reservations.filter((r) => r.status === 'picked_up');
    const totalReservations = reservations.filter((r) => r.status !== 'cancelled');

    const mealsRescued = pickedUpReservations.reduce((sum, r) => sum + r.quantity, 0);

    let totalMoneySaved = 0;
    let totalOriginalValue = 0;

    pickedUpReservations.forEach((res) => {
      const listing = listings.find((l) => l.id === res.listingId);
      const originalUnitPrice = listing ? listing.originalPrice : res.unitPrice * 2.2;
      const savingsPerUnit = Math.max(0, originalUnitPrice - res.unitPrice);
      totalMoneySaved += savingsPerUnit * res.quantity;
      totalOriginalValue += originalUnitPrice * res.quantity;
    });

    const foodWasteKg = +(mealsRescued * 0.40).toFixed(1);
    const carbonSavedKg = +(mealsRescued * 1.05).toFixed(1);

    const claimRate = totalReservations.length > 0
      ? +((pickedUpReservations.length / totalReservations.length) * 100).toFixed(1)
      : 85.0;

    const activeStallsCount = stalls.filter((s) => s.approved).length;

    return {
      mealsRescued,
      totalMoneySaved: +totalMoneySaved.toFixed(2),
      totalOriginalValue: +totalOriginalValue.toFixed(2),
      foodWasteKg,
      carbonSavedKg,
      claimRate,
      activeStallsCount,
    };
  }, [reservations, listings, stalls]);

  // CSV Export for Project Team and Campus Management
  const exportImpactCsv = () => {
    const rows = [
      ['Universiti Malaya CampusBite - Impact Tracker & Food Rescue Report'],
      ['Prepared for: Campus Management & Project Team WIX2002 OCC6 Team 3'],
      [`Generated at: ${new Date().toLocaleString()}`],
      [''],
      ['Summary Metrics', 'Value'],
      ['Total Meals Rescued', impactStats.mealsRescued],
      ['Total Student Money Saved (MYR)', `RM ${impactStats.totalMoneySaved.toFixed(2)}`],
      ['Total Original Food Value (MYR)', `RM ${impactStats.totalOriginalValue.toFixed(2)}`],
      ['Estimated Food Waste Prevented (kg)', `${impactStats.foodWasteKg} kg`],
      ['Estimated GHG Emission Saved (kg CO2e)', `${impactStats.carbonSavedKg} kg`],
      ['Reservation Claim Rate (%)', `${impactStats.claimRate}% (Target: 80%)`],
      ['Approved Active Stalls', impactStats.activeStallsCount],
      [''],
      ['Stall Breakdown'],
      ['Stall Name', 'Location', 'Meals Rescued', 'Total Sales (RM)', 'Money Saved by Students (RM)', 'Approval Status'],
    ];

    stalls.forEach((stall) => {
      const stallRes = reservations.filter((r) => r.stallId === stall.id && r.status === 'picked_up');
      const stallMeals = stallRes.reduce((acc, r) => acc + r.quantity, 0);
      const stallSales = stallRes.reduce((acc, r) => acc + r.totalPrice, 0);

      let stallSavings = 0;
      stallRes.forEach((r) => {
        const item = listings.find((l) => l.id === r.listingId);
        const originalPrice = item ? item.originalPrice : r.unitPrice * 2.2;
        stallSavings += (originalPrice - r.unitPrice) * r.quantity;
      });

      rows.push([
        `"${stall.name}"`,
        `"${stall.location}"`,
        stallMeals.toString(),
        `RM ${stallSales.toFixed(2)}`,
        `RM ${stallSavings.toFixed(2)}`,
        stall.approved ? 'Approved' : 'Pending',
      ]);
    });

    rows.push(['']);
    rows.push(['Detailed Verified Pickups Log']);
    rows.push(['Reservation ID', 'Student Name', 'Student Email', 'Stall Name', 'Item Rescued', 'Qty', 'Paid (RM)', 'Pickup Time', 'Rating', 'Feedback']);

    reservations
      .filter((r) => r.status === 'picked_up')
      .forEach((r) => {
        rows.push([
          r.code,
          `"${r.studentName}"`,
          r.studentEmail,
          `"${r.stallName}"`,
          `"${r.item}"`,
          r.quantity.toString(),
          `RM ${r.totalPrice.toFixed(2)}`,
          r.pickedUpAt ? new Date(r.pickedUpAt).toLocaleString() : 'N/A',
          r.feedback?.rating?.toString() || 'N/A',
          `"${(r.feedback?.comment || '').replace(/"/g, '""')}"`,
        ]);
      });

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CampusBite_Impact_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addNotification('CSV Downloaded', 'Impact report exported successfully.', 'success');
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.STALLS);
    localStorage.removeItem(STORAGE_KEYS.LISTINGS);
    localStorage.removeItem(STORAGE_KEYS.RESERVATIONS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    setUsers(INITIAL_USERS);
    setStalls(INITIAL_STALLS);
    setListings(INITIAL_LISTINGS);
    setReservations(INITIAL_RESERVATIONS);
    setCurrentUserId(null);
    addNotification('Data Reset', 'All demo data has been restored to default initial state.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        users,
        stalls,
        listings,
        reservations,
        notifications,
        requestStudentOtp,
        verifyStudentOtp,
        signInStallOwner,
        createStallAndSignIn,
        signInAdmin,
        logout,
        reserveListing,
        cancelReservation,
        submitFeedback,
        createListing,
        updateListing,
        cancelListing,
        repostListing,
        confirmPickup,
        updateStallProfile,
        createStallProfile,
        approveStall,
        impactStats,
        exportImpactCsv,
        resetAllData,
        removeNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
