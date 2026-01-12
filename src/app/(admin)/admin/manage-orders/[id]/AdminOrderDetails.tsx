'use client'
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Button from '@/app/components/Button';
import Modal from '@/app/components/Modal';
import Input from '@/app/components/Input';
import { useGetSingleAdminOrderQuery, usePayoutToSellerMutation, useRefundOrderMutation } from '@/app/store/services/api';
import { toast } from 'react-toastify';
import MiniListView from '@/app/components/MiniListView';

const states = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA', Colorado: 'CO', Connecticut: 'CT', Delaware: 'DE', Florida: 'FL', Georgia: 'GA', Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA', Kansas: 'KS', Kentucky: 'KY', Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN', Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND', Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT', Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY',
};

const AdminOrderDetails = () => {
  const params = useParams();
  const id = params?.id as string | undefined;
  const router = useRouter();
  const { data: allOrders, error, isLoading } = useGetSingleAdminOrderQuery(id, {
    refetchOnMountOrArgChange: true,
  });
  const [showPopup, setShowPopup] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    streetAddress: '', city: '', state: '', zipCode: '',
  });
  const [showRefundReasonPopup, setShowRefundReasonPopup] = useState(false);
  const [showPaymentRelease, setShowPaymentRelease] = useState(false);
  const [refundReason, setRefundReason] = useState('');
  const [invoiceId, setInvoiceId] = useState('');

  const [payoutToSeller, { isLoading: payoutLoading }] = usePayoutToSellerMutation();
  const [refundOrder, { isLoading: refundLoading }] = useRefundOrderMutation();

  useEffect(() => {
    if (allOrders?.data) {
      const source = allOrders.data;
      const fallback = allOrders.data.buyerUser || {};
      setShippingAddress({
        streetAddress: source.streetAddress || fallback.streetAddress || '',
        city: source.city || fallback.city || '',
        state: source.state || fallback.state || '',
        zipCode: source.zipCode || fallback.zipCode || '',
      });
    }
  }, [allOrders]);

  const handleClosePopup = () => {
    setShowPopup(false);
    setShowRefundReasonPopup(false);
    setShowPaymentRelease(false);
  };

  const handleDownloadInvoice = (invoiceReceipt: any) => {
    window.location.href = invoiceReceipt;
  };

  const alreadyPayout = () => {
    toast.error('Already Paid to Seller');
  };

  // These should be replaced with RTK Query mutations if you add them to your API slice
  const PayoutToSeller = async () => {
    try {
      const data = await payoutToSeller(id).unwrap();
      if (data.statusCode !== 200) {
        toast.error(data.message);
        setShowPaymentRelease(false);
        return;
      } else {
        toast.success(data.message);
        setShowPaymentRelease(false);
        router.push('/admin/manage-orders');
      }
    } catch (error:any) {
      setShowPaymentRelease(false);
      toast.error(error.data.message);
    }
  };

  const RefundToBuyer = async () => {
    if (refundReason === '') {
      toast.error('Please enter a Valid Reason before submitting.');
      return false;
    }
    try {
      const data = await refundOrder({ invoiceId, refundReason }).unwrap();
      setInvoiceId('');
      setRefundReason('');
      setShowRefundReasonPopup(false);
      if (data.statusCode !== 200) {
        toast.error(data.message);
        return;
      } else {
        toast.success(data.message);
      }
    } catch (error) {
      toast.error('Error processing refund');
    }
  };

  const orderNotReceived = (invoiceId: any) => {
    setInvoiceId(invoiceId);
    setShowRefundReasonPopup(true);
  };

  const itemPrice = Number(allOrders?.data?.itemPrice) || 0;
  const plateformFee = Number(allOrders?.data?.plateformFee) || 0;
  const sellerPrice = itemPrice - plateformFee;

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-4">
        <Button text="Back" onClick={() => router.push('/admin/manage-orders')} />
        <h1 className="text-2xl sm:text-3xl font-bold">Order Details</h1>
        <div></div>
      </div>
      <div className="px-[1%] xl:px-[20%] mb-6">
        <p className="text-xl font-bold text-bright-green">Order No: {id}</p>
        <div className="space-y-4 mt-3">
          <div className="lg:flex gap-4">
            {/* Buyer info */}
            <div className="lg:w-1/2 mb-4 lg:mb-0 rounded-lg shadow-sm border p-3">
              <p className="text-xl text-center w-full font-bold text-bright-green mb-2">Buyer Information</p>
              <table className="w-full border-collapse  text-white">
                <tbody>
                  <tr><td className=" font-bold text-bright-green">Full Name:</td><td className="p-1">{allOrders?.data?.buyerUser?.fullname || 'N/A'}</td></tr>
                  <tr><td className=" font-bold text-bright-green">Username:</td><td className="p-1">{allOrders?.data?.buyerUser?.username || 'N/A'}</td></tr>
                  <tr><td className=" font-bold text-bright-green break-words">Email:</td><td className="p-1 break-words break-all whitespace-normal">{allOrders?.data?.buyerUser?.email || 'N/A'}</td></tr>
                  <tr><td className=" font-bold text-bright-green">Address:</td><td className="p-1">{allOrders?.data?.buyerUser?.streetAddress || 'N/A'}, {allOrders?.data?.buyerUser?.city || 'N/A'}, {allOrders?.data?.buyerUser?.state || 'N/A'} {allOrders?.data?.buyerUser?.zipCode || 'N/A'}</td></tr>
                </tbody>
              </table>
            </div>
            {/* Seller info */}
            <div className=" lg:w-1/2 rounded-lg shadow-sm border p-3">
              <p className="text-xl w-full font-bold text-bright-green mb-2 text-center">Seller Information</p>
              <table className="w-full border-collapse  text-white">
                <tbody>
                  <tr><td className=" font-bold text-bright-green">Full Name:</td><td className="p-1">{allOrders?.data?.sellerUser?.fullname || 'N/A'}</td></tr>
                  <tr><td className=" font-bold text-bright-green">Username:</td><td className="p-1">{allOrders?.data?.sellerUser?.username || 'N/A'}</td></tr>
                  <tr><td className=" font-bold text-bright-green break-words">Email:</td><td className="p-1 break-words break-all whitespace-normal">{allOrders?.data?.sellerUser?.email || 'N/A'}</td></tr>
                  <tr><td className=" font-bold text-bright-green">Address:</td><td className="p-1">{allOrders?.data?.sellerUser?.streetAddress || 'N/A'}, {allOrders?.data?.sellerUser?.city || 'N/A'}, {allOrders?.data?.sellerUser?.state || 'N/A'} {allOrders?.data?.sellerUser?.zipCode || 'N/A'}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          {/* Listing info - now using MiniListView */}
          <div className="border p-4 rounded-lg shadow-sm">
            <MiniListView
              img={allOrders?.data?.listing?.featuredImage}
              title={allOrders?.data?.listing?.title}
              description={allOrders?.data?.listing?.description}
              // You can pass other props as needed
            />
          </div>
          {/* Shipping info */}
          <div className="border p-3 rounded-lg">
            <p className="text-xl w-full font-bold text-bright-green mb-2">Shipping Information:</p>
            <div className=" items-start w-full bg-transparent">
              <div className=" font-bold text-bright-green">Tracking Number: <span className="text-white">{allOrders?.data?.deliveryTrackingNumber || 'N/A'}</span></div>
              <div className="text-bright-green font-medium p-1">
                <div className="flex flex-col sm:flex-row"><span className="sm:mr-2 font-bold">Origin Address:</span><span className="text-white">{allOrders?.data?.sellerUser?.streetAddress || 'N/A'}, {allOrders?.data?.sellerUser?.city || 'N/A'}, {allOrders?.data?.sellerUser?.state || 'N/A'} {allOrders?.data?.sellerUser?.zipCode || 'N/A'}</span></div>
              </div>
              <div className="text-bright-green font-medium p-1">
                <div className="flex flex-col sm:flex-row"><span className="sm:mr-2 font-bold">Destination Address:</span><span className="text-white">{shippingAddress.streetAddress}, {shippingAddress.city}, {shippingAddress.state}, {shippingAddress.zipCode}</span></div>
              </div>
            </div>
          </div>
          {/* Invoice info */}
          <div className="border rounded-lg p-3">
            <p className="text-xl text-start w-full font-bold text-bright-green mb-2">Invoice Details:</p>
            <div className="lg:flex gap-4">
              <div className="lg:w-1/2 mb-4 lg:mb-0 ">
                <div className="w-full bg-transparent">
                  <table className="w-full border-collapse  text-white">
                    <tbody>
                      <tr><td className=" font-bold text-bright-green">Item Price</td><td className="p-1">$ {allOrders?.data?.itemPrice || 'N/A'}</td></tr>
                      <tr><td className=" font-bold text-bright-green">Shipping Price:</td><td className="p-1">$ {allOrders?.data?.shipmentAmount || 'N/A'}</td></tr>
                      <tr><td className=" font-bold text-bright-green">State Tax: </td><td className="p-1 break-words">{typeof allOrders?.invoice?.total_taxes?.[0]?.amount === 'number' ? `$ ${allOrders.invoice.total_taxes[0].amount / 100}` : 'N/A'}</td></tr>
                      <tr className="border-t-2"><td className=" font-bold text-bright-green">Total Amount: </td><td className="p-1 break-words">${(((allOrders?.invoice?.total_taxes[0]?.amount / 100) || 0) + (parseFloat(allOrders?.data?.shipmentAmount) || 0) + (parseFloat(allOrders?.data?.itemPrice) || 0)).toFixed(2)} <span className="capitalize">({allOrders?.data?.paymentStatus?.toLowerCase() || '--'})</span></td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className=" lg:w-1/2 "></div>
            </div>
            <div className="border-t-2 pt-2">
              <p>You will receive <span className="text-bright-green"> 18% </span> of the item price as the platform fee. The amount credited to you will be <span className="text-bright-green underline">$ {allOrders?.data?.plateformFee || 'N/A'}</span> , released after the payment is successfully processed to the seller. Seller will receive  <span className="text-bright-green underline"> $ {sellerPrice || 'N/A'}</span>.</p>
            </div>
          </div>
          {/* Refund Box */}
          {allOrders?.data?.buyerRequestReason !== null && (
            <div className="border p-3 rounded-lg">
              <p className="text-xl w-full font-bold text-bright-green mb-2">Order Refund :</p>
              <div className=" items-start w-full bg-transparent">
                <div className="">
                  <p className="text-bright-green">Refund Reason : <span className="text-white">{allOrders?.data?.buyerRequestReason || 'No Any Reason Given by Buyer'}</span></p>
                  <p className="text-bright-green">Refund Status : <span className="text-white"> {allOrders?.data?.buyerRequestStatus}</span></p>
                </div>
              </div>
            </div>
          )}
          <div>
            <div className="rounded-lg flex items-center flex-wrap gap-5 bg-transparent">
              {allOrders?.data?.payoutStatus === 'PAID' ? (
                <Button text={'Already Paid to Seller'} variant="success" onClick={alreadyPayout} />
              ) : allOrders?.data?.paymentStatus === 'PAID' ? (
                <Button text={'Release Payment'} variant={allOrders?.data?.orderStatus !== 'COMPLETED' ? 'disable' : 'success'} disabled={allOrders?.data?.orderStatus !== 'COMPLETED'} onClick={() => setShowPaymentRelease(true)} />
              ) : null}
              {allOrders?.data?.buyerRequestReason !== null && (
                <Button text={'Refund payment'} variant={allOrders?.data?.buyerRequestStatus === 'APPROVED' ? 'disable' : 'success'} disabled={allOrders?.data?.buyerRequestStatus === 'APPROVED'} onClick={() => orderNotReceived(allOrders?.data?.id)} />
              )}
              <Button text={'Download Invoice'} variant="success" onClick={() => handleDownloadInvoice(allOrders?.data?.invoiceReceipt)} />
            </div>
          </div>
        </div>
      </div>
      {/* Payment Release Modal */}
      <Modal isOpen={showPaymentRelease} onClose={handleClosePopup} title="Payout to Seller" size="md">
        <p className="mb-4">Are you sure you want to payout the Seller?</p>
        <div className="flex justify-end gap-2">
          <Button text="Cancel" onClick={handleClosePopup} />
          <Button text="Submit" loading={payoutLoading} onClick={PayoutToSeller} />
        </div>
      </Modal>
      {/* Refund Reason Modal */}
      <Modal isOpen={showRefundReasonPopup} onClose={handleClosePopup} title="Refund Payment to Buyer" size="md">
        <p className="mb-2">Please enter a valid reason to proceed the refund to the buyer. This action is not reversible so be careful.</p>
        <Input
          label="Refund Reason"
          value={refundReason}
          onChange={e => setRefundReason(e.target.value)}
          inputClassName="bg-white text-black"
        />
        <div className="flex justify-end gap-2 mt-4">
          <Button text="Cancel" onClick={handleClosePopup} />
          <Button text="Submit" loading={refundLoading} onClick={RefundToBuyer} />
        </div>
      </Modal>
    </div>
  );
};

export default AdminOrderDetails;