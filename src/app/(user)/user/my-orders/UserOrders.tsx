'use client'
import React, { useTransition } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { IoArrowBackSharp } from 'react-icons/io5'
import CircularProgress from '@mui/material/CircularProgress'

const tabs = [
  { name: 'Order Sold', href: '/user/my-orders/order-sold' },
  { name: 'Order Purchased', href: '/user/my-orders/order-purchased' },
]

export const Spinner = () => (
  <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-bright-green"></div>
)

const UserOrders = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleTabClick = (href: string) => {
    if (href !== pathname) {
      startTransition(() => {
        router.push(href)
      })
    }
  }

  return (
    <div className="relative min-h-screen">
      {isPending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
          <Spinner />
        </div>
      )}
      <div className=" mt-2 mb-6 px-[1%]">

<div className='flex mb-6 justify-between items-center'>
<div>
  <button

        onClick={() => {
          if (window.history.length > 1) {
            router.back();
          } else {
            router.push('/');
          }
        }}
        className="rounded-md cursor-pointer bg-bright-green p-2 z-50 border border-transparent text-center text-sm text-black transition-all shadow-sm hover:shadow-lg focus:bg-dark-green focus:shadow-none active:bg-dark-green hover:bg-dark-green active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
        aria-label="Go Back"
      >
        <IoArrowBackSharp />
      </button>
</div>

<div>

      <h1 className="flex-1 text-center text-xl lg:text-4xl font-bold text-white -ml-12">My Orders</h1>
</div>


<div>

</div>

</div>

        <div className="inline-flex shadow overflow-hidden border border-black bg-white text-black">
          {tabs.map((tab) => {
            const isActive = pathname === tab.href
            return (
              <button
                key={tab.href}
                onClick={() => handleTabClick(tab.href)}
                className={`px-6 py-2 text-base font-medium focus:outline-none transition-colors duration-200
                  ${isActive ? 'bg-bright-green text-black md:min-w-[10rem]' : 'md:min-w-[10rem] bg-transparent text-black hover:bg-white'}
                  ${isPending ? 'opacity-60 cursor-not-allowed' : ''}
                `}
                aria-current={isActive ? 'page' : undefined}
                disabled={isPending}
              >
                {tab.name}
              </button>
            )
          })}
        </div>
      </div>
      <div className='px-[1%]'>
        {children}
      </div>
    </div>
  )
}

export default UserOrders