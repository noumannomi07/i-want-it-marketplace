'use client'
import React, { useState } from 'react'
import { useGetAllListingsQuery, useDeleteUserMutation, useDeleteListingImageMutation, useDeleteListingMutation } from '@/app/store/services/api';
import MegaListView from '@/app/components/MegaListView';
import Modal from '@/app/components/Modal';
import { toast } from 'react-toastify';
import Button from '@/app/components/Button';
import Pagination from '@/app/components/Pagination';
import PageLoader from '@/app/components/PageLoader';
import { useRouter } from 'next/navigation';

const AdminAllListings = () => {
  const { data, isLoading, error, refetch } = useGetAllListingsQuery('', { refetchOnMountOrArgChange: true });
  const [deleteUser, { isLoading: isDeletingUser }] = useDeleteUserMutation();
  const [deleteListingImage, { isLoading: isDeletingImage }] = useDeleteListingImageMutation();
  const [deleteListing, { isLoading: isDeletingListing }] = useDeleteListingMutation();
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmType, setConfirmType] = useState<'user' | 'image' | 'listing' | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const router = useRouter();

  const handleDeleteUser = (userId: string) => {
    setSelectedId(userId);
    setConfirmType('user');
    setShowConfirm(true);
  };

  const handleDeleteImage = (listingId: string) => {
    setSelectedId(listingId);
    setConfirmType('image');
    setShowConfirm(true);
  };

  const handleDeleteListing = (listingId: string) => {
    setSelectedId(listingId);
    setConfirmType('listing');
    setShowConfirm(true);
  };

  const handleNavigateToDetail = (listing: any) => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('adminReturnTo', '/admin/all-listings');
    }
    router.push(`/listings/${listing.slug}`);
  };

  const confirmDelete = async () => {
    if (!selectedId || !confirmType) return;
    try {
      let response;
      if (confirmType === 'user') {
        response = await deleteUser(selectedId).unwrap();
      } else if (confirmType === 'image') {
        response = await deleteListingImage(selectedId).unwrap();
      } else if (confirmType === 'listing') {
        response = await deleteListing(selectedId).unwrap();
      }
      if (response?.message) {
        toast.success(response.message);
      } else {
        toast.success('Deleted successfully!');
      }
    } catch (err: any) {
      toast.error(err?.data?.message || 'An error occurred');
    } finally {
      setShowConfirm(false);
      setSelectedId(null);
      setConfirmType(null);
      refetch(); // Refetch listings after successful delete or error
    }
  };

  if (isLoading) return <PageLoader />;
  if (error) return <div>Error loading listings.</div>;

  const listings = data?.data || [];
  const totalItems = listings.length;
  const totalPages = Math.ceil(totalItems / limit);
  const paginatedListings = listings.slice((page - 1) * limit, page * limit);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">All Listings</h1>
      {listings.length === 0 ? (
        <div>No listings found.</div>
      ) : (
        <>
        <div className="flex flex-col gap-4">
          {paginatedListings.map((listing: any) => (
            <MegaListView
              key={listing.id}
              listing={listing}
              showDeleteButton={true}
              onDelete={() => handleDeleteUser(listing.listingPostedBy.id)}
              onViewDetail={() => handleNavigateToDetail(listing)}
              buttons={[
                {
                  title: "Delete Image",
                  onClick: () => handleDeleteImage(listing.id),
                  classes: "bg-white text-black font-semibold py-2 rounded",
                  type: "danger"
                },
                {
                  title: "Delete Listing",
                  onClick: () => handleDeleteListing(listing.id),
                  classes: "bg-white text-black font-semibold py-2 rounded",
                  type: "danger"
                }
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
        title="Confirm Delete"
      >
        <div>
          {confirmType === 'user' && 'Are you sure you want to delete this user?'}
          {confirmType === 'image' && 'Are you sure you want to delete this image?'}
          {confirmType === 'listing' && 'Are you sure you want to delete this listing?'}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button text="Cancel" variant="danger" onClick={() => setShowConfirm(false)} />
                   <Button text={'Delete'} variant="delete" loading={isDeletingUser || isDeletingImage || isDeletingListing}  onClick={confirmDelete}
            disabled={isDeletingUser || isDeletingImage || isDeletingListing} />
        </div>
      </Modal>
    </div>
  );
}

export default AdminAllListings