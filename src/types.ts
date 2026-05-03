/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum CategoryType {
  EXPENSE = 'expense',
  INCOME = 'income',
}

export interface Category {
  id: string;
  name: string;
  icon: keyof typeof import('./icons.ts').ALL_ICONS;
  color: string;
  type: CategoryType;
  subcategories: string[];
}

export interface Transaction {
  id: string;
  amount: number;
  categoryId: string;
  subcategory?: string;
  description: string;
  date: string;
  type: CategoryType;
  isRecurring: boolean;
}

export interface RecurringPayment {
  id: string;
  amount: number;
  categoryId: string;
  subcategory?: string;
  description: string;
  dayOfMonth: number;
  type: CategoryType;
  lastProcessedMonth?: string; // YYYY-MM
  reminderDaysBefore?: number;
}

export interface UserProfile {
  name: string;
  email: string;
  profession: string;
  avatarUrl?: string;
}

export interface AppState {
  transactions: Transaction[];
  recurringPayments: RecurringPayment[];
  currency: string;
  pin: string | null;
  isLocked: boolean;
  isPremium: boolean;
  profile: UserProfile | null;
  cardInfo: {
    number: string;
    name: string;
    expiry: string;
  };
}

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'housing',
    name: 'Logement',
    icon: 'Home',
    color: '#22c55e',
    type: CategoryType.EXPENSE,
    subcategories: ['Loyer', 'Électricité', 'Eau', 'Assurance', 'Internet'],
  },
  {
    id: 'food',
    name: 'Alimentation',
    icon: 'Utensils',
    color: '#10b981',
    type: CategoryType.EXPENSE,
    subcategories: ['Courses', 'Restaurant', 'Café'],
  },
  {
    id: 'transport',
    name: 'Transport',
    icon: 'Car',
    color: '#059669',
    type: CategoryType.EXPENSE,
    subcategories: ['Carburant', 'Bus/Métro', 'Taxi', 'Entretien'],
  },
  {
    id: 'leisure',
    name: 'Loisirs',
    icon: 'Gamepad2',
    color: '#047857',
    type: CategoryType.EXPENSE,
    subcategories: ['Cinéma', 'Sport', 'Voyage', 'Abonnements'],
  },
  {
    id: 'salary',
    name: 'Revenus',
    icon: 'Wallet',
    color: '#34d399',
    type: CategoryType.INCOME,
    subcategories: ['Salaire', 'Freelance', 'Cadeau', 'Vente'],
  },
];

export const DEVISES = [
  { code: 'HTG', symbol: 'G', name: 'Gourde Haïtienne' },
  { code: 'USD', symbol: '$', name: 'Dollar Américain' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'CAD', symbol: '$', name: 'Dollar Canadien' },
];
