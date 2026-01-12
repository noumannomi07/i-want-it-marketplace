"use client";
import React, { useState, useEffect } from "react";
import Modal from "@/app/components/Modal";
import Button from "@/app/components/Button";
import Input from "@/app/components/Input";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { useSendBuyNowRequestMutation, useGetUserQuery } from "@/app/store/services/api";

interface BuyNowPopupProps {
  isOpen: boolean;
  onClose: () => void;
  listingId: number | null;
  messageId: string | null;
  listingTitle?: string;
  offerPrice?: string;
}

const BuyNowPopup: React.FC<BuyNowPopupProps> = ({
  isOpen,
  onClose,
  listingId,
  messageId,
  listingTitle = "Item",
  offerPrice = "0.00"
}) => {
  console.log('BuyNowPopup props:', { isOpen, listingId, messageId, listingTitle, offerPrice });
  const [formData, setFormData] = useState({
    phone: "",
    streetAddress: "",
    city: "",
    state: "",
    zipCode: "",
    houseNumber: "",
  });
  const [sendBuyNowRequest, { isLoading: isSubmitting }] = useSendBuyNowRequestMutation();
  const router = useRouter();
  
  // Fetch user data to check existing address
  const { data: userData } = useGetUserQuery('');

  // Pre-populate form with existing user address if available
  useEffect(() => {
    if (userData?.data && isOpen) {
      const user = userData.data;
      setFormData(prev => ({
        ...prev,
        phone: user.phone || "",
        streetAddress: user.streetAddress || "",
        city: user.city || "",
        state: user.state || "",
        zipCode: user.zipCode || "",
        houseNumber: user.houseNumber || "",
      }));
    }
  }, [userData, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!listingId || !messageId) {
      toast.error("Missing required information");
      return;
    }

   

    try {
      const buyNowData = {
        listingId,
        messageId,
        // shippingAddress: formData,
        offerPrice
      };

      await sendBuyNowRequest(buyNowData).unwrap();
      
      toast.success("Buy Now request sent successfully! The seller will create your invoice.");
      onClose();
      // Optionally refresh the conversation or redirect
      router.refresh();
    } catch (error: any) {
      console.error("Error sending Buy Now request:", error);
      toast.error(error?.data?.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Buy Now - Shipping Information"
      size="lg"
    >
      <div className="p-3 sm:p-1">
        <div className="mb-4 sm:mb-6 text-center">
          <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
            Complete Your Purchase
          </h3>
          <p className="text-gray-300 text-xs sm:text-sm px-2">
            Please provide your shipping address to complete the purchase of "{listingTitle}"
          </p>
          <div className="mt-2 p-2 sm:p-3 bg-green-900/20 border border-green-500 rounded-lg mx-2">
            <p className="text-green-400 text-xs sm:text-sm">
              Offer Price: <span className="font-bold">${offerPrice}</span>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="">
        <div className="shadow-lg rounded-2xl p-6">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
    <div>
      <p className="text-sm text-white">Phone Number</p>
      <p className="text-base font-medium text-white">{formData.phone}</p>
    </div>
    <div>
      <p className="text-sm text-white">Street Address</p>
      <p className="text-base font-medium text-white">{formData.streetAddress}</p>
    </div>

    <div>
      <p className="text-sm text-white">City</p>
      <p className="text-base font-medium text-white">{formData.city}</p>
    </div>

    <div>
      <p className="text-sm text-white">State</p>
      <p className="text-base font-medium text-white">{formData.state}</p>
    </div>
    <div>
      <p className="text-sm text-white">ZIP Code</p>
      <p className="text-base font-medium text-white">{formData.zipCode}</p>
    </div>
  </div>
</div>


          <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-3 sm:pt-4">
            <Button
              type="button"
              variant="danger"
              text="Cancel"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto order-2 sm:order-1"
            />
            <Button
              type="submit"
              variant="success"
              text="Send Buy Now Request"
              loading={isSubmitting}
              className="w-full sm:w-auto order-1 sm:order-2"
            />
          </div>
        </form>

        <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-blue-900/20 border border-blue-500 rounded-lg">
          <p className="text-blue-300 text-xs text-center sm:text-left">
            <strong>Note:</strong> After submitting this request, the seller will create an invoice 
            and send it to your email. Please check your spam folder if you don't receive it.
          </p>
          <p className="text-blue-300 text-xs text-center sm:text-left mt-2">
            <strong>Tip:</strong> You can update your default address in{" "}
            <button 
              onClick={() => router.push('/user/settings')}
              className="text-bright-green underline hover:text-white"
            >
              Settings
            </button>{" "}
            to pre-fill this form in the future.
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default BuyNowPopup;
