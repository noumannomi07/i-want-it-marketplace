
"use client";
// import BackStep from '@/app/components/backStep/BackStep';
import MiniListView from '@/app/components/MiniListView';
import { useGetAllAdminOrdersQuery, useGetStripeBalanceQuery } from '@/app/store/services/api';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Pagination from '@/app/components/Pagination';
import Input from '@/app/components/Input';
import PageLoader from '@/app/components/PageLoader';

const AdminManageOrdersTable = () => {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const {
    data: allOrders,
    error,
    isLoading,
  } = useGetAllAdminOrdersQuery({ page, limit });

  const {
    data: balance,
    error: balanceerror,
    isLoading: balanceLoading,
  } = useGetStripeBalanceQuery('');

  const totalItems = allOrders?.data.total || 0;
  const totalPages = Math.ceil(totalItems / limit);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  useEffect(() => {
    if (error) toast.error('Failed to fetch orders.');
    if (balanceerror) toast.error('Failed to fetch balance.');
  }, [error, balanceerror]);

  if (isLoading) return <PageLoader />;

  const handleRowClick = (val: any) => {
    const itemPrice = Number(val.itemPrice) || 0;
    if (itemPrice === 0) {
      toast.error('Seller has not created the invoice yet.');
      return;
    }
    router.push(`/admin/manage-orders/${val.id}`);
  };

  return (
    <div className="container-fluid mx-3">
      <div className="text-2xl sm:text-3xl font-bold mb-4 flex gap-3 justify-between items-center mt-3">
        {/* <BackStep href="/" /> */}
        <div></div>
        <span>Manage Orders</span>
        <div>
          <p className="text-sm">
            <span className="text-bright-green">Available Balance : </span>
            $ {(balance?.availableBalanceInDollars)?.toFixed(2)}
          </p>
          <p className="text-sm">
            <span className="text-bright-green">Pending Balance : </span>
            $ {(balance?.pendingBalanceInDollars)?.toFixed(2)}
          </p>
        </div>
      </div>
      <hr className="border-bright-green border-2 w-full" />

      <div className="grid grid-cols-1 mt-6">
        <div className="overflow-x-auto mb-16">
          <table className="table border-2 border-[#343434] rounded w-full">
            <thead className="text-[#03F719] font-bold bg-[#343434] rounded">
              <tr>
                <th className="text-start text-[16px] p-2">Order no.</th>
                <th className="text-start text-[16px] p-2">Item</th>
                <th className="text-start text-[16px] p-2">Order Status</th>
                <th className="text-start text-[16px] p-2">Payment Status</th>
                <th className="text-start text-[16px] p-2">Payout Status</th>
                <th className="text-start text-[16px] p-2">Total Price</th>
                <th className="text-start text-[16px] p-2">Order Details</th>
              </tr>
            </thead>
            <tbody className="text-[#959595] text-base">
              {allOrders?.data?.invoices?.map((val: any, ind: any) => (
                <tr
                  className=" cursor-pointer    border-b border-[#343434] dark:bg-gray-800 dark:border-gray-700 hover:bg-[#1f2937] dark:hover:bg-gray-600 text-white"
                  key={ind}
                  onClick={() => handleRowClick(val)}
                >
                  <td className="p-3 text-sm">Order # - {val.id}</td>
                  <td className="p-3 text-sm">
                    <MiniListView
                      title={val?.listing?.title}
                      img={val?.listing?.featuredImage}
                      imgClassName="h-[55px] min-w-[55px] max-w-[55px]"
                      mainClassName="border-none"
                    />
                  </td>
                  <td className="p-3 text-sm capitalize">{val.orderStatus.toLowerCase()}</td>
                  <td className="p-3 text-sm capitalize">{val.paymentStatus.toLowerCase() || '--'}</td>
                  <td className="p-3 text-sm capitalize">{val?.payoutStatus.toLowerCase() || '--'}</td>
                  <td className="p-3 text-sm">
                    ${' '}
                    {(Number(val.itemPrice) || 0) +
                      (Number(val.shipmentAmount) || 0) +
                      (Number(val.stateTaxAmount) || 0)}
                  </td>
                  <td
                    className="p-3 capitalize text-bright-green text-sm hover:underline cursor-pointer underline"
                    onClick={e => { e.stopPropagation(); handleRowClick(val); }}
                  >
                    View Details
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
         {totalItems > 0 && (
            <div className="flex flex-col md:flex-row gap-5 justify-center items-center mt-4 md:float-right">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
                perPage={limit}
                onPerPageChange={newLimit => {
                  setLimit(newLimit);
                  setPage(1);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminManageOrdersTable;