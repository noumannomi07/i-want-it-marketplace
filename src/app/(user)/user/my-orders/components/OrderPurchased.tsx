"use client";
import React, { useState } from "react";
import { MdDone } from "react-icons/md";
import { useGetSoldPurchasedOrdersQuery } from '@/app/store/services/api';
import { toast } from "react-toastify";
import MiniListView from "@/app/components/MiniListView";
import Button from "@/app/components/Button";
import {
  OrderReceivedModal,
  OrderNotReceivedModal,
  OrderCancelModal,
} from "./OrderPopups";
import Pagination from "@/app/components/Pagination";
import CircularProgress from "@mui/material/CircularProgress";
import {
  useMarkOrderReceivedMutation,
  useRequestRefundMutation,
  useCancelOrderMutation
} from '@/app/store/services/api';

const OrderPurchased = () => {
  const { data, isLoading, error, refetch } = useGetSoldPurchasedOrdersQuery('');
  const purchasedOrders = data?.data?.purchasedOrders || [];

  // Modal state
  const [showOrderReceivedPopup, setShowOrderReceivedPopup] = useState(false);
  const [showOrderNotReceivedPopup, setShowOrderNotReceivedPopup] = useState(false);
  const [showOrderCancelPopup, setShowOrderCancelPopup] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState("");
  const [orderRecievedLoading, setOrderRecievedLoading] = useState(false);
  const [refundLoading, setRefundLoading] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Handlers
  const handleReceivedOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    setShowOrderReceivedPopup(true);
  };
  const handleOrderNotReceived = (orderId: string) => {
    setSelectedOrderId(orderId);
    setShowOrderNotReceivedPopup(true);
  };
  const handleOrderCancel = (orderId: string) => {
    setSelectedOrderId(orderId);
    setShowOrderCancelPopup(true);
  };
  const handleClosePopup = () => {
    setShowOrderReceivedPopup(false);
    setShowOrderNotReceivedPopup(false);
    setShowOrderCancelPopup(false);
    setRefundReason("");
    setSelectedOrderId(null);
  };

  // Dummy submit handlers (replace with your API logic)
  const [markOrderReceived, { isLoading: markOrderReceivedLoading }] = useMarkOrderReceivedMutation();
  const [requestRefund, { isLoading: requestRefundLoading }] = useRequestRefundMutation();
  const [cancelOrder, { isLoading: cancelOrderLoading }] = useCancelOrderMutation();

  const submitOrderRecieved = async () => {
    if (!selectedOrderId) return;
    try {
      await markOrderReceived(selectedOrderId).unwrap();
      toast.success('Order marked as received!');
      handleClosePopup();
      // refetch(); // No longer needed, handled by RTK Query tags
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to mark order as received');
    }
  };
  const submitForRefund = async () => {
    if (!selectedOrderId) return;
    try {
      await requestRefund({ invoiceId: selectedOrderId, refundReason }).unwrap();
      toast.success('Refund requested!');
      handleClosePopup();
      // refetch(); // No longer needed, handled by RTK Query tags
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to request refund');
    }
  };

  const paginatedOrders = purchasedOrders.slice((currentPage - 1) * perPage, currentPage * perPage);
  const totalPages = Math.ceil(purchasedOrders.length / perPage);

  return (
    <div className="grid grid-cols-1">
      <div className="overflow-x-auto">
        <table
          className="table border-2 border-[#343434] rounded w-full"
          style={{ borderRadius: 10 }}
        >
          <thead className="text-[#03F719] font-bold  bg-[#343434] rounded">
            <tr>
              <th className="text-start text-[16px]  p-2">Order no.</th>
              <th className="text-start text-[16px]  p-2">Item</th>
              <th className=" text-sm text-center p-2">Click Box<span className="text-xs block">when order is Received</span></th>
              <th className="text-start text-[16px] p-2">Order Status</th>
              <th className="text-start text-[16px] p-2">Payment Status</th>
              <th className="text-start text-[16px] p-2">Total Price</th>
              <th className="text-start text-[16px] p-2">Tracking no.</th>
              <th className="text-start text-[16px] p-2">Actions</th>
            </tr>
          </thead>
          <tbody className="text-[#959595] text-base">
            {isLoading ? (
              <tr><td colSpan={8} className="text-center p-3"><CircularProgress sx={{color:'#03F719'}}/></td></tr>
            ) : error ? (
              <tr><td colSpan={8} className="text-center p-3 text-red-500">Error loading purchased orders.</td></tr>
            ) : purchasedOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center p-3 text-lg">
                  <div>
                    <p>No Item Purchased Yet.</p>
                    <div className="flex items-center justify-center mt-4">
                      <Button
                        text="Create Listings"
                        variant={"success"}
                        navigateTo="/create-listing"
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
                    <td className="p-3 text-sm">Order-{value?.orderId}</td>
                    <td className="p-3">
                      <MiniListView
                        img={value?.listingImage || ""}
                        title={value?.listingTitle || ""}
                        imgClassName="h-[35px] min-w-[55px]"
                        titleClassName="text-[13px] font-[400] line-clamp-2 text-ellipsis leading-tight"
                        mainClassName="border-none"
                      />
                    </td>
                    {value.orderStatus == 'COMPLETED' ? (
                      <td className="p-3 text-sm capitalize justify-center">
                        <div className=" flex items-center justify-center">
                          <div className="border-2 border-bright-green p-2 w-[fit-content] min-w-[5rem] text-bright-green font-bold flex items-center">I Got It! <MdDone className="text-bright-green text-lg hidden md:block" /> </div>
                        </div>
                      </td>
                    ) : (
                      <td className="p-3 text-sm capitalize justify-center">
                        <div className="flex items-center justify-center">
                          <div
                            className="border border-bright-green p-4 w-[fit-content] cursor-pointer"
                            onClick={() => {
                              if (value.orderStatus === 'PENDING') {
                                toast.error("Seller hasn't been added any tracking number yet or your parcel hasn't been dispatched");
                              } else if (value.orderStatus === 'CANCELLED') {
                                toast.error("Your order has been cancelled.");
                              } else {
                                handleReceivedOrder(value.orderId);
                              }
                            }}
                          ></div>
                        </div>
                      </td>
                    )}
                    <td className="p-3 text-sm capitalize">{value.orderStatus.toLowerCase() || "N/A"}</td>
                    <td className="p-3 text-sm capitalize">{value.paymentStatus.toLowerCase() || "N/A"}</td>
                    <td className="p-3 text-sm">${totalAmount?.toFixed(2) || "0.00"}</td>
                    <td className="p-3 text-sm">{value.trackingNumber || "N/A"}</td>
                    <td className="text-sm">
                      <div className="relative">
                        <select
                          onChange={(e) => {
                            const action = e.target.value;
                            if (action === "refund") {
                              if (value.orderStatus == 'PENDING_REVIEW') {
                                toast.warning("Your refund request is under review. Once it's approved, you will be notified.");
                              } else {
                                handleOrderNotReceived(value.orderId);
                              }
                            } else if (action === "received") {
                              handleReceivedOrder(value.orderId);
                            } else if (action === "cancel") {
                              if (value.orderStatus === "SHIPPED") {
                                toast.warning("The Item has Shipped and is not eligible for Cancellation.");
                              } else {
                                handleOrderCancel(value.orderId);
                              }
                            } else if (action === "invoice") {
                              window.location.href = value.invoiceReceipt;
                            }
                            e.target.value = "";
                          }}
                          className="border-none text-sm bg-transparent text-[#959595] outline-none cursor-pointer appearance-none transition-all duration-500 ease-in-out focus:border-black focus:outline-none focus:ring focus:ring-[#212121]"
                        
                        >
                          <option
                            className="bg-[#212121] text-[#959595] hover:bg-gray-500 border-none px-3 py-2"
                            value=""
                            disabled
                            selected
                          >
                            Select Option
                          </option>
                          <option
                            className="bg-[#212121] text-[#959595] hover:bg-gray-500 border-none px-3 py-2"
                            value="invoice"
                            disabled={!value.invoiceReceipt}
                          >
                            Download Invoice
                          </option>
                          <option
                            className="bg-[#212121] text-[#959595] hover:bg-gray-500 border-none px-3 py-2"
                            value="refund"
                            disabled={
                              value.BuyerRequestStatus == 'PENDING_REVIEW' ||
                              value.orderStatus == "COMPLETED" ||
                              !(
                                value.paymentStatus === "PAID"
                              )
                            }
                          >
                            Refund Request
                          </option>
                          <option
                            className="bg-[#212121] text-[#959595] hover:bg-gray-500 border-none px-3 py-2"
                            value="cancel"
                            disabled={
                              value.BuyerRequestStatus == 'PENDING_REVIEW' ||
                              value.orderStatus == "COMPLETED" || value.orderStatus == "SHIPPED"
                            }
                          >
                            Cancel Order
                          </option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
<div className="mb-10">
        {purchasedOrders.length > 0 && (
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
      {/* Popups */}
      <OrderReceivedModal
        isOpen={showOrderReceivedPopup}
        onClose={handleClosePopup}
        onSubmit={submitOrderRecieved}
        loading={markOrderReceivedLoading}
      />
      <OrderNotReceivedModal
        isOpen={showOrderNotReceivedPopup}
        onClose={handleClosePopup}
        onSubmit={submitForRefund}
        loading={requestRefundLoading}
        refundReason={refundReason}
        setRefundReason={setRefundReason}
      />
      <OrderCancelModal
        isOpen={showOrderCancelPopup}
        onClose={handleClosePopup}
        onSubmit={submitForRefund}
        loading={requestRefundLoading}
        refundReason={refundReason}
        setRefundReason={setRefundReason}
      />
    </div>
  );
};

export default OrderPurchased;