/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Home, 
  Utensils, 
  Car, 
  Gamepad2, 
  ShoppingCart, 
  Activity, 
  Zap, 
  Coffee, 
  Phone, 
  Plane, 
  Heart, 
  Star, 
  Briefcase, 
  CreditCard, 
  Gift, 
  Dumbbell, 
  Music, 
  Camera, 
  Book, 
  Languages, 
  Umbrella, 
  Cloud, 
  Sun, 
  Moon, 
  Wind, 
  Droplets, 
  Target, 
  Shield, 
  Key, 
  Lock, 
  Bell, 
  Mail, 
  Wallet,
  Bus,
  Tv,
  Wifi,
  Smartphone,
  Layers,
  Award,
  BarChart3,
  Globe,
  Scissors,
  Palette,
  Coffee as CoffeeIcon,
  ShoppingBag,
  MapPin,
  CircleHelp,
  Edit
} from 'lucide-react';

export const ICON_LIBRARY = {
  // Transport
  'Transport': [Car, Bus, Plane, MapPin],
  // Logement
  'Maison': [Home, Zap, Droplets, Wifi],
  // Alimentation
  'Alimentation': [Utensils, Coffee, ShoppingCart, ShoppingBag],
  // Loisirs
  'Loisirs': [Gamepad2, Music, Tv, Umbrella, Camera, Heart],
  // Santé
  'Santé': [Activity, Heart, Star, Dumbbell],
  // Finances
  'Finance': [Wallet, CreditCard, Briefcase, Target],
  // Technologie
  'Tech': [Smartphone, Zap, Layers, Shield],
  // Divers
  'Divers': [Gift, Book, Languages, Palette, Key, Bell, Sun, Moon]
} as const;

export const ALL_ICONS = {
  Home, Utensils, Car, Gamepad2, ShoppingCart, Activity, Zap, Coffee, Phone, Plane, 
  Heart, Star, Briefcase, CreditCard, Gift, Dumbbell, Music, Camera, Book, Languages, 
  Umbrella, Cloud, Sun, Moon, Wind, Droplets, Target, Shield, Key, Lock, Bell, Mail,
  Wallet, Bus, Tv, Wifi, Smartphone, Layers, Award, BarChart3, Globe, Scissors, Palette, ShoppingBag, MapPin, CircleHelp, Edit
};
