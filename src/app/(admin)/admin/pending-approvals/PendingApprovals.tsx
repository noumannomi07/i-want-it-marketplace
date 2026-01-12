'use client'
import React, { useState } from 'react';
import { useGetPendingListingsQuery, useActivatePendingListingMutation, useSendPendingWarningEmailMutation, useDeleteListingMutation, useDeleteUserMutation } from '@/app/store/services/api';
import MegaListView from '@/app/components/MegaListView';
import Modal from '@/app/components/Modal';
import { toast } from 'react-toastify';
import Button from '@/app/components/Button';
import Pagination from '@/app/components/Pagination';
import PageLoader from '@/app/components/PageLoader';
import { useRouter } from 'next/navigation';

const PendingApprovals = () => {
  const { data, isLoading, error, refetch } = useGetPendingListingsQuery('', { refetchOnMountOrArgChange: true });
  const [activateListing, { isLoading: isActivating }] = useActivatePendingListingMutation();
  const [sendWarningEmail, { isLoading: isWarning }] = useSendPendingWarningEmailMutation();
  const [deleteListing, { isLoading: isDeletingListing }] = useDeleteListingMutation();
  const [deleteUser, { isLoading: isDeletingUser }] = useDeleteUserMutation();

  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmType, setConfirmType] = useState<'activate' | 'warning' | 'listing' | 'user' | null>(null);
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const listings = data?.data || [];
  const totalItems = listings.length;
  const totalPages = Math.ceil(totalItems / limit);
  const paginatedListings = listings.slice((page - 1) * limit, page * limit);

  const router = useRouter();

  const handleActivateListing = (listing: any) => {
    setSelectedListing(listing);
    setConfirmType('activate');
    setShowConfirm(true);
  };

  const handleSendWarning = (listing: any) => {
    setSelectedListing(listing);
    setConfirmType('warning');
    setShowConfirm(true);
  };

  const handleDeleteListing = (listing: any) => {
    setSelectedListing(listing);
    setConfirmType('listing');
    setShowConfirm(true);
  };

  const handleDeleteUser = (listing: any) => {
    setSelectedListing(listing);
    setConfirmType('user');
    setShowConfirm(true);
  };

  const handleNavigateToDetail = (listing: any) => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('adminReturnTo', '/admin/pending-approvals');
    }
    router.push(`/listings/${listing.slug}`);
  };

  const confirmAction = async () => {
    if (!selectedListing || !confirmType) return;
    try {
      let response;
      if (confirmType === 'activate') {
        response = await activateListing(selectedListing.id).unwrap();
      } else if (confirmType === 'warning') {
        response = await sendWarningEmail({ listingId: selectedListing.id, userId: selectedListing.listingPostedBy.id }).unwrap();
      } else if (confirmType === 'listing') {
        response = await deleteListing(selectedListing.id).unwrap();
      } else if (confirmType === 'user') {
        response = await deleteUser(selectedListing.listingPostedBy.id).unwrap();
      }
      if (response?.message) {
        toast.success(response.message);
      } else {
        toast.success('Action successful!');
      }
    } catch (err: any) {
      toast.error(err?.data?.message || 'An error occurred');
    } finally {
      setShowConfirm(false);
      setSelectedListing(null);
      setConfirmType(null);
      refetch();
    }
  };

  if (isLoading) return <PageLoader />;
  if (error) return <div>Error loading pending listings.</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Pending Approvals</h1>
      {listings.length === 0 ? (
        <div>No pending listings found.</div>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {paginatedListings.map((listing: any) => (
              <MegaListView
                key={listing.id}
                listing={listing}
                showDeleteButton={true}
                onDelete={() => handleDeleteUser(listing)}
                onViewDetail={() => handleNavigateToDetail(listing)}
                buttons={[
                  {
                    title: 'Activate Listing',
                    onClick: () => handleActivateListing(listing),
                    classes: 'bg-bright-green text-black font-semibold py-2 rounded',
                    type: 'success',
                    loading: isActivating && selectedListing?.id === listing.id && confirmType === 'activate',
                  },
                  {
                    title: 'Send Warning',
                    onClick: () => handleSendWarning(listing),
                    classes: 'bg-yellow-400 text-black font-semibold py-2 rounded hover:bg-yellow-300',
                    type: 'warning',
                    loading: isWarning && selectedListing?.id === listing.id && confirmType === 'warning',
                  },
                  {
                    title: 'Delete Listing',
                    onClick: () => handleDeleteListing(listing),
                    classes: 'bg-white text-black font-semibold py-2 rounded hover:bg-red-500 hover:text-white',
                    type: 'danger',
                    loading: isDeletingListing && selectedListing?.id === listing.id && confirmType === 'listing',
                  },
                ]}
              />
            ))}
          </div>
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
        </>
      )}
      <Modal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Confirm Action"
      >
        <div>
          {confirmType === 'activate' && 'Are you sure you want to activate this listing?'}
          {confirmType === 'warning' && 'Are you sure you want to send a warning email for this listing?'}
          {confirmType === 'listing' && 'Are you sure you want to delete this listing?'}
          {confirmType === 'user' && 'Are you sure you want to delete this user?'}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button text="Cancel" variant="danger" onClick={() => setShowConfirm(false)} />
          {confirmType === 'user' && (
            <Button
              text={'Delete User'}
              variant="delete"
              loading={isDeletingUser}
              onClick={confirmAction}
              disabled={isDeletingUser}
            />
          )}
              {confirmType === 'listing' && (
            <>
          <Button
            text={'Delete'}
            variant="delete"
            loading={isActivating || isWarning || isDeletingListing}
            onClick={confirmAction}
            disabled={isActivating || isWarning || isDeletingListing}
          />   

            </>
          )}
              {confirmType === 'activate' && (
            <>
          <Button
            text={'Confirm'}
            variant="success"
            loading={isActivating || isWarning || isDeletingListing}
            onClick={confirmAction}
            disabled={isActivating || isWarning || isDeletingListing}
          />   

            </>
          )}

              {confirmType === 'warning' && (
            <>
          <Button
            text={'Send Warning'}
            variant="warning"
            loading={isActivating || isWarning || isDeletingListing}
            onClick={confirmAction}
            disabled={isActivating || isWarning || isDeletingListing}
          />   

            </>
          )}
          
         
        </div>
      </Modal>
    </div>
  );
};

export default PendingApprovals;