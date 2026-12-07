import { LayoutDashboard, SlidersHorizontal, Gauge } from 'lucide-react';

export const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/predict', label: 'Predict', icon: SlidersHorizontal },
  { to: '/model-performance', label: 'Model Performance', icon: Gauge },
];
