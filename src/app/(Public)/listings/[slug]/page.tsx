"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { IoArrowBackSharp, IoClose } from "react-icons/io5";
import { toast } from "react-toastify";
import Button from "@/app/components/Button";
import Modal from "@/app/components/Modal";
import PageLoader from "@/app/components/PageLoader";
import { useGetListingDetailsQuery, useActivatePendingListingMutation, useDeleteListingMutation, useDeleteListingImageMutation } from '@/app/store/services/api';
import { useSelector } from "react-redux";

const ListingDetails = () => {
  const params = useParams();
  const slug = params?.slug as string | undefined;
  const router = useRouter();
  const { data, isLoading, error, refetch } = useGetListingDetailsQuery(slug);
  const [activateListing, { isLoading: isActivating }] = useActivatePendingListingMutation();
  const [deleteListing, { isLoading: isDeletingListing }] = useDeleteListingMutation();
  const [deleteListingImage, { isLoading: isDeletingImage }] = useDeleteListingImageMutation();

  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmType, setConfirmType] = useState<'activate' | 'listing' | 'image' | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [gotItLoading, setGotItLoading] = useState(false);

  const user = useSelector((state: any) => state.user.user);
  const isOwner = user && data?.listingPostedBy?.id === user.id;
  const isAdmin = user && user.role === 'admin';

  const handleBack = () => router.back();

  const handleActivateListing = () => {
    setConfirmType('activate');
    setShowConfirm(true);
  };

  const handleDeleteListing = () => {
    setConfirmType('listing');
    setShowConfirm(true);
  };

  const handleDeleteImage = () => {
    setConfirmType('image');
    setShowConfirm(true);
  };

  const confirmAction = async () => {
    if (!data || !confirmType) return;
    setModalLoading(true);
    try {
      let response;
      if (confirmType === 'activate') {
        response = await activateListing(data.id).unwrap();
      } else if (confirmType === 'listing') {
        response = await deleteListing(data.id).unwrap();
      } else if (confirmType === 'image') {
        response = await deleteListingImage(data.id).unwrap();
      }
      if (response?.message) {
        toast.success(response.message);
      } else {
        toast.success('Action successful!');
      }
      setShowConfirm(false);
      setConfirmType(null);
      if (confirmType === 'activate') {
        refetch();
      } else if (confirmType === 'listing' || confirmType === 'image') {
        const returnTo = typeof window !== 'undefined' ? sessionStorage.getItem('adminReturnTo') || '/admin/all-listings' : '/admin/all-listings';
        router.push(returnTo);
      }
    } catch (err: any) {
      toast.error(err?.data?.message || 'An error occurred');
    } finally {
      setModalLoading(false);
    }
  };

  // Handler for logged-in, non-owner actions
  const handleOffer = () => {
    toast.success("Offer sent to the buyer!");
    // TODO: Implement actual offer logic (API call, etc.)
  };
  const handleSaveToProfile = () => {
    toast.success("Listing saved to your profile!");
    // TODO: Implement actual save logic (API call, etc.)
  };

  const handleGotIt = () => {
    setGotItLoading(true);
    router.push(`/user/listings/i-have-got-it/${data.id}`);
  };

  if (isLoading) return <PageLoader />;
  if (error) return <div>Error loading listing details.</div>;

  return (
    <>
      <div className="absolute py-8 px-4">
        <button onClick={handleBack} className="rounded-md bg-bright-green p-2 border border-transparent text-center text-sm text-black transition-all shadow-sm hover:shadow-lg focus:bg-dark-green focus:shadow-none active:bg-dark-green hover:bg-dark-green active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none">
          <span className="text-xl">
            <IoArrowBackSharp />
          </span>
        </button>
      </div>
      <div className="flex items-center justify-center h-auto my-10 px-5">
        <div className="md:w-[70%] lg:w-[50%] xl:w-[30%] bg-transparent border border-bright-green rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
          <div className="w-auto items-center justify-center flex h-[500px] relative">
            <Image
              src={
                data?.featuredImage ||
                "https://iwiygi-assets.s3.amazonaws.com/not_found_image.png"
              }
              alt="No Image"
              className="items-center max-h-[500px] justify-center rounded-md"
              layout="fill"
            />
          </div>
          <div className="p-5">
            <h5 className="mb-2 text-2xl font-bold tracking-tight text-white dark:text-white break-words">
              {data?.title}
            </h5>
            <p className="mb-3 font-normal text-white break-words">
              {data?.description}
            </p>
            {/* ADMIN ACTIONS ONLY */}
            {isAdmin ? (
              data?.isApprovedByAdmin === false ? (
                <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                  <Button
                    text="Activate Listing"
                    variant="success"
                    className="w-full"
                    loading={isActivating}
                    onClick={handleActivateListing}
                  />
                  <Button
                    text="Delete Listing"
                    variant="danger"
                    className="w-full"
                    loading={isDeletingListing}
                    onClick={handleDeleteListing}
                  />
                </div>
              ) : (
                <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                  <Button
                    text="Delete Image"
                    variant="danger"
                    className="w-full"
                    loading={isDeletingImage}
                    onClick={handleDeleteImage}
                  />
                  <Button
                    text="Delete Listing"
                    variant="danger"
                    className="w-full"
                    loading={isDeletingListing}
                    onClick={handleDeleteListing}
                  />
                </div>
              )
            ) : !user ? (
              // Guest actions
              <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                <Button
                  text="I've Got it!"
                  variant="success"
                  className="w-full"
                  onClick={() => setShowLoginModal(true)}
                />
                <Button
                  text="Save to Profile"
                  variant="info"
                  className="w-full"
                  onClick={() => setShowLoginModal(true)}
                />
              </div>
            ) : isOwner ? (
              // Owner actions
              <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                <Button
                  text="Edit Listing"
                  variant="success"
                  className="w-full"
                  onClick={() => router.push(`/edit-listing/${data.id}`)}
                />
                <Button
                  text="Delete Listing"
                  variant="danger"
                  className="w-full"
                  onClick={handleDeleteListing}
                />
              </div>
            ) : (
              // Logged in, not owner
              <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                <Button
                  text="I've Got it!"
                  variant="success"
                  className="w-full"
                  onClick={handleGotIt}
                  loading={gotItLoading}
                />
                <Button
                  text="Save to Profile"
                  variant="info"
                  className="w-full"
                  onClick={handleSaveToProfile}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Confirm Modal for admin actions */}
      <Modal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Confirm Action"
      >
        <div>
          {confirmType === 'activate' && 'Are you sure you want to activate this listing?'}
          {confirmType === 'listing' && 'Are you sure you want to delete this listing?'}
          {confirmType === 'image' && 'Are you sure you want to delete this image?'}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button text="Cancel" variant="danger" onClick={() => setShowConfirm(false)} />
         {confirmType === 'activate' && (
          <>
              <Button
            text={'Confirm'}
            variant="success"
            loading={modalLoading}
            onClick={confirmAction}
            disabled={modalLoading}
          />
          </>
         )}

          {confirmType === 'listing' && (
          <>
              <Button
            text={'Delete'}
            variant="delete"
            loading={modalLoading}
            onClick={confirmAction}
            disabled={modalLoading}
          />
          </>
         )}

          {confirmType === 'image' && (
          <>
              <Button
            text={'Delete'}
            variant="delete"
            loading={modalLoading}
            onClick={confirmAction}
            disabled={modalLoading}
          />
          </>
         )}

      
        </div>
      </Modal>
      {/* Login Modal for guest actions */}
      <Modal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)}>
        <div className="p-6 text-center">
          <h2 className="text-xl font-bold mb-2">Login Required</h2>
          <p className="mb-4">You have to login first to proceed to the next step.</p>
         <div className="flex justify-center items-center">
           <Button
            text="Go to Login"
            variant="success"
            className="mr-2"
            onClick={() => router.push('/login')}
          />
          <Button
            text="Cancel"
            variant="danger"
            onClick={() => setShowLoginModal(false)}
          />
         </div>
        </div>
      </Modal>
    </>
  );
};

export default ListingDetails; 