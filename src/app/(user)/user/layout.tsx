import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import React from "react";
import ReduxProvider from "../../store/ReduxProvider";

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  const role = cookieStore.get('role')?.value;
   if (!token) {
      redirect('/login');
    }else if(role !== 'user'){
      redirect('/admin');
    }

  return (
    <ReduxProvider>
      <div >
        {/* <AppHeader /> */}
        <div>{children}</div>
      </div>
    </ReduxProvider>
  );
}
