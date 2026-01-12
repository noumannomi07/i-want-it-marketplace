"use client";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

import { MdFileDownload } from "react-icons/md";
import { FaEdit } from "react-icons/fa";
import { useGetSoldPurchasedOrdersQuery } from '@/app/store/services/api';
import {
  useAddTrackingNumberMutation,
  useMarkOrderReceivedMutation,
  useRequestRefundMutation,
  useCancelOrderMutation
} from '@/app/store/services/api';
import Button from "@/app/components/Button";
import MiniListView from "@/app/components/MiniListView";
import Pagination from "@/app/components/Pagination";
import { Spinner } from "../UserOrders";
import CircularProgress from "@mui/material/CircularProgress";
import { AddTrackingNumberModal } from './OrderPopups';

const OrderSold = () => {
  const { data, isLoading, error, refetch } = useGetSoldPurchasedOrdersQuery('');
  const soldOrders = data?.data?.soldOrders || [];
  const [shippingMethodModal, setShippingMethodModal] = useState(false);
  const [buyerAdressInfoModal, setBuyerAdressInfoModal] = useState(false);
  const [radioID, setRadioID] = useState("1");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [showAddTrackingNumberPopup, setShowAddTrackingNumberPopup] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [addTrackingNumber, { isLoading: addTrackingNumberLoading }] = useAddTrackingNumberMutation();

  // ... (modal handlers, etc. from original code)

  // Only the sold orders table and related logic
  const paginatedOrders = soldOrders.slice((currentPage - 1) * perPage, currentPage * perPage);
  const totalPages = Math.ceil(soldOrders.length / perPage);

  const handleOpenTrackingNumber = (orderId: string, existingTrackingNumber: string | null) => {
    setSelectedOrderId(orderId);
    setTrackingNumber(existingTrackingNumber || "");
    setShowAddTrackingNumberPopup(true);
  };
  const handleCloseTrackingNumber = () => {
    setSelectedOrderId(null);
    setTrackingNumber("");
    setShowAddTrackingNumberPopup(false);
  };
  const handleSubmitTrackingNumber = async () => {
    if (!selectedOrderId || !trackingNumber) {
      toast.error("Please enter a tracking number before submitting.");
      return;
    }
    try {
      await addTrackingNumber({ invoiceId: selectedOrderId, trackingNumber }).unwrap();
      toast.success("Tracking number added!");
      handleCloseTrackingNumber();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to add tracking number");
    }
  };

  return (
    <div className="grid grid-cols-1">
      <div className="overflow-x-auto">
        <table
          className="table border-2 border-[#343434] rounded w-full"
          style={{ borderRadius: 10 }}
        >
          <thead className="text-[#03F719] font-bold  bg-[#343434] rounded">
            <tr>
              <th className="text-start text-[16px] p-2">Order no.</th>
              <th className="text-start text-[16px] p-2">Item</th>
              <th className="text-start text-[16px] p-2">Order Status</th>
              <th className="text-start text-[16px] p-2">Payment Status</th>
              <th className="text-start text-[16px] p-2">Shipping Address</th>
              <th className="text-start text-[16px] p-2">Total Price</th>
              <th className="text-start text-[16px] p-2">Invoice</th>
              <th className="text-start text-[16px] p-2">Tracking no.</th>
            </tr>
          </thead>
          <tbody className="text-[#959595] text-base">
            {isLoading ? (
              <tr><td colSpan={8} className="text-center p-3"><CircularProgress sx={{color:'#03F719'}}/></td></tr>
            ) : error ? (
              <tr><td colSpan={8} className="text-center p-3 text-red-500">Error loading sold orders.</td></tr>
            ) : soldOrders.length === 0 ? (
              <tr>
                <td colSpan={12} className="text-center p-3 text-lg">
                  <div>
                    <p>No Item Sold Yet.</p>
                    <div className="flex items-center justify-center mt-4">
                      <Button
                        text="All Listings"
                        variant={"success"}
                        navigateTo="/listings/search"
                      />
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedOrders.map((value: any, index: any) => {
                const itemPrice = parseFloat(value?.itemPrice) || 0;
                const shipmentAmount = parseFloat(value?.shipmentAmount) || 0;
                const stateTaxAmount = parseFloat(value?.stateTaxAmount) || 0;
                const totalAmount = itemPrice + shipmentAmount + stateTaxAmount;
                return (
                  <tr className="border-b border-[#343434]" key={index + (currentPage - 1) * perPage}>
                    <td className="p-3 text-sm">Order-{value.orderId}</td>
                    <td className="p-3">
                      <MiniListView
                        img={value?.listingImage || ""}
                        title={value.listingTitle || ""}
                        imgClassName="h-[35px] min-w-[55px]"
                        titleClassName="text-[12px] font-[400] line-clamp-2 text-ellipsis leading-tight"
                        mainClassName="border-none"
                      />
                    </td>
                    <td className="p-3 text-sm capitalize">{value.orderStatus?.toLowerCase() || "N/A"}</td>
                    <td className="p-3 text-sm capitalize">{value?.paymentStatus?.toLowerCase() || "N/A"}</td>
                    <td className="p-3 text-sm">
                      {value.paymentStatus === 'PAID' ? (
                        value?.fullAddress?.trim() !== "" ? value.fullAddress : value?.buyerfullAddress || "N/A"
                      ) : (
                        "You can view after payment"
                      )}
                    </td>
                    <td className="p-3 text-sm">${totalAmount?.toFixed(2) || "0.00"}</td>
                    <td className="p-3 text-sm">
                      <button
                        className="flex items-center gap-1 text-bright-green text-sm hover:underline cursor-pointer"
                        onClick={() => {
                          if (value.paymentStatus === 'PAID') {
                            window.location.href = value.invoiceReceipt;
                          } else {
                            toast.error('The buyer has not paid the invoice yet.');
                          }
                        }}
                      >
                        <MdFileDownload className="text-[1.2rem]" />
                        <span>Invoice</span>
                      </button>
                    </td>
                    <td className="p-3 text-sm">
                      <p className="flex gap-3 items-center">
                        {value?.trackingNumber || "N/A"}{" "}
                        <FaEdit
                          className={`text-[1.2rem] ${value.orderStatus === "COMPLETED"
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-bright-green cursor-pointer"
                          }`}
                          onClick={() => {
                              handleOpenTrackingNumber(value.orderId, value.trackingNumber);
                         
                            // if (value.orderStatus !== "COMPLETED" && value.paymentStatus === "PAID") {
                            //   handleOpenTrackingNumber(value.orderId, value.trackingNumber);
                            // }
                          }}
                        />
                      </p>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
<div className="mb-10">
      
      {soldOrders.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          perPage={perPage}
          onPerPageChange={(newPerPage) => {
            setPerPage(newPerPage);
            setCurrentPage(1);
          }}
        />
      )}
    </div>
    <AddTrackingNumberModal
      isOpen={showAddTrackingNumberPopup}
      onClose={handleCloseTrackingNumber}
      onSubmit={handleSubmitTrackingNumber}
      loading={addTrackingNumberLoading}
      trackingNumber={trackingNumber}
      setTrackingNumber={setTrackingNumber}
    />
    </div>
  );
};

export default OrderSold;