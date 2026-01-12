"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { useFetchListingByUserIdQuery, useDeleteListingMutation } from '@/app/store/services/api';
import MegaListView from '@/app/components/MegaListView';
import Pagination from '@/app/components/Pagination';
import PageLoader from '@/app/components/PageLoader';
import { toast } from 'react-toastify';
import { IoAddOutline, IoHeartOutline, IoListOutline, IoPersonOutline } from 'react-icons/io5';
import ListingHeader from '@/app/components/ListingHeader';
import Modal from '@/app/components/Modal';
import Button from '@/app/components/Button';

const MyListings = () => {
  const user = useSelector((state: any) => state.user.user);
  const userId = user?.id;
  const { data, isLoading, error, refetch } = useFetchListingByUserIdQuery(userId, { skip: !userId });
  const [deleteListing] = useDeleteListingMutation();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const navButtons = [
    { icon: <IoListOutline className="text-black text-xl" />, label: 'All', route: '/all-listings' },
    { icon: <IoPersonOutline className="text-black text-xl" />, label: 'User Saved', route: '/user/my-listings' },
    { icon: <IoHeartOutline className="text-black text-xl" />, label: 'Favorites', route: '/user/saved-listings' },
    { icon: <IoAddOutline className="text-black text-xl" />, label: 'Create', route: '/user/create-listing' },
  ];

  if (isLoading) return (
    <div className="p-4">
      <ListingHeader heading="My Listings" buttons={navButtons} />
      <div className="text-center py-8"><PageLoader/></div>
    </div>
  );

  const listings = data?.data || [];
  const totalItems = listings.length;
  const totalPages = Math.ceil(totalItems / limit);
  const paginatedListings = listings.slice((page - 1) * limit, page * limit);

  const handleEditListing = (listingId: string) => {
    router.push(`/user/edit-listing/${listingId}`);
  };

  const handleDeleteListing = (listingId: string) => {
    setSelectedId(listingId);
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    if (!selectedId) return;
    setDeletingId(selectedId);
    try {
      await deleteListing(selectedId).unwrap();
      toast.success('Listing deleted successfully!');
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || 'Failed to delete listing.');
    } finally {
      setDeletingId(null);
      setShowConfirm(false);
      setSelectedId(null);
    }
  };

  return (
    <div className="p-4">
      <ListingHeader heading="My Listings" buttons={navButtons} />
      {paginatedListings.length > 0 ? (
        paginatedListings.map((listing: any) => (
          <div className='mb-5' key={listing.id}>
            <MegaListView
              listing={listing}
              buttons={[
                {
                  title: 'Edit Listing',
                  onClick: () => handleEditListing(listing.id),
                  classes: 'bg-[var(--bright-green)] text-black font-bold py-2 rounded-lg w-full text-lg',
                },
                {
                  title: 'Delete Listing',
                  onClick: () => handleDeleteListing(listing.id),
                  classes: 'bg-white text-black hover:bg-gray-300 font-bold py-2 rounded-lg w-full text-lg border border-black',
                  loading: deletingId === listing.id,
                },
              ]}
            />
          </div>
        ))
      ) : (
        <div className="text-center py-8">No listings found.</div>
      )}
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
      <Modal isOpen={showConfirm} onClose={() => setShowConfirm(false)} title="Confirm Delete">
        <div className="text-center">
          <p>Are you sure you want to delete this listing?</p>
         
            <div className="flex justify-end gap-2 mt-4">
                    <Button text="Cancel" variant="danger" onClick={() => setShowConfirm(false)}
             />
                             <Button text={'Delete'} variant="delete"  onClick={confirmDelete}
              disabled={deletingId !== null} loading={deletingId !== null} />
                  </div>
        </div>
      </Modal>
    </div>
  );
};

export default MyListings;