import React from 'react';
import UserOrders from './UserOrders';

export default function MyOrdersLayout({ children }: { children: React.ReactNode }) {
  return <UserOrders>{children}</UserOrders>;
} 