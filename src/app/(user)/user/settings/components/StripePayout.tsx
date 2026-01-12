"use client";
import Button from "@/app/components/Button";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { useStripeOnboardingMutation, useStripeUploadDocumentsMutation } from '@/app/store/services/api';

const StripePayout = ({ userDetail }: any) => {
  const [onBoardingLinkPre, setOnBoardingLinkPre] = useState<boolean>(false);
  const [accountType, setAccountType] = useState<string>("individual");
  const router = useRouter();

  const [stripeOnboarding] = useStripeOnboardingMutation();
  const [stripeUploadDocuments] = useStripeUploadDocumentsMutation();

  const handleOnBoarding = async () => {
    setOnBoardingLinkPre(true);
    try {
      const data = await stripeOnboarding(accountType).unwrap();
      if (data?.data) {
        window.open(data.data, "_blank");
      } else {
        toast.error("Failed to get Stripe onboarding link");
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "An error occurred while connecting to Stripe");
    }
    setOnBoardingLinkPre(false);
  };

  const handleUploadDocuments = async (accountId: string) => {
    if (!accountId) {
      toast.error("Stripe Account ID is missing!");
      return;
    }
    setOnBoardingLinkPre(true);
    try {
      const data = await stripeUploadDocuments(accountId).unwrap();
      if (data?.data) {
        window.open(data.data.uploadLink, "_blank");
      } else {
        toast.error(data.message || "Failed to get upload documents link");
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "An error occurred while connecting to Stripe");
    }
    setOnBoardingLinkPre(false);
  };

  return (
    <div className="flex justify-center flex-col items-center">
      <div className="md:max-w-[70%] lg:max-w-[65%] xl:max-w-[43%]">
        {userDetail?.stripeAccountId && userDetail?.stripeAccountStatus === "1" && (
          <p className="text-xl text-dark-green  mb-0 text-center">
            Your account is already connected
          </p>
        )}
        <div className="flex gap-4 items-center justify-center mt-4">
          {["individual", "company"].map((type) => (
            <label key={type} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="accountType"
                value={type}
                checked={accountType === type}
                onChange={() => setAccountType(type)}
                className="sr-only"
              />
              <span
                className={`inline-block w-4 h-4 rounded-full border-2 transition-all duration-200
                  ${accountType === type ? "bg-[var(--bright-green,#00FF00)] border-[var(--bright-green,#00FF00)]" : "bg-black border-white"}
                `}
              />
              <span className="text-white font-medium">{type === "individual" ? "Individual" : "Business"}</span>
            </label>
          ))}
        </div>
        <div className="flex justify-center flex-col gap-6 items-center mt-6">
          {accountType === 'individual' && (
            <Button
              variant="success"
              text={
                userDetail?.stripeAccountId && userDetail?.stripeAccountStatus !== null && userDetail.accountType === 'individual'
                  ? 'Re-Connect Stripe'
                  : 'Connect Stripe'
              }
              loading={onBoardingLinkPre}
              onClick={handleOnBoarding}
            />
          )}
          {accountType === 'company' && (
            <Button
              variant="success"
              text={
                userDetail?.stripeAccountId && userDetail?.stripeAccountStatus !== null && userDetail.accountType === 'company'
                  ? 'Re-Connect Business Stripe'
                  : 'Connect Business Stripe'
              }
              loading={onBoardingLinkPre}
              onClick={handleOnBoarding}
            />
          )}
          {userDetail?.stripeAccountId && userDetail?.stripeAccountStatus == null && userDetail?.accountType === "company" && (
            <Button
              variant="success"
              text={'Upload Documents'}
              loading={onBoardingLinkPre}
              onClick={() => handleUploadDocuments(userDetail.stripeAccountId)}
            />
          )}
        </div>
        <div>
          <h4 className="text-xl text-dark-green mb-0">Note:</h4>
          <p className="text-sm">
            When Buying & Selling you must register with STRIPE to Pay or
            Receive funds
          </p>
        </div>
      </div>
    </div>
  );
};

export default StripePayout;