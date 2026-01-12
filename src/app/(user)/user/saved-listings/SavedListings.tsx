'use client'
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { useFetchSavedListingsQuery, useRemoveListingMutation } from '@/app/store/services/api';
import MegaListView from '@/app/components/MegaListView';
import Pagination from '@/app/components/Pagination';
import PageLoader from '@/app/components/PageLoader';
import { toast } from 'react-toastify';
import { IoAddOutline, IoHeartOutline, IoListOutline, IoPersonOutline } from 'react-icons/io5';
import ListingHeader from '@/app/components/ListingHeader';
import { FetchBaseQueryError } from '@reduxjs/toolkit/query';

const SavedListings = () => {
  const user = useSelector((state: any) => state.user.user);
  const { data, isLoading, error, refetch } = useFetchSavedListingsQuery(undefined, { skip: !user });
  const [removeListing] = useRemoveListingMutation();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const router = useRouter();
  const [gotItLoadingId, setGotItLoadingId] = useState<string | null>(null);
    const navButtons = [
      { icon: <IoListOutline className="text-black text-xl" />, label: 'All', route: '/all-listings' },
      { icon: <IoPersonOutline className="text-black text-xl" />, label: 'User Saved', route: '/user/my-listings' },
      { icon: <IoHeartOutline className="text-black text-xl" />, label: 'Favorites', route: '/user/saved-listings' },
      { icon: <IoAddOutline className="text-black text-xl" />, label: 'Create', route: '/user/create-listing' },
    ];
  if (isLoading) return (
    <div className="p-4">
      <ListingHeader heading="Saved Listings" buttons={navButtons} />
      <div className="text-center py-8"><PageLoader/></div>
    </div>
  );

  const isFetchBaseQueryError = (
  error: unknown
): error is FetchBaseQueryError =>
  typeof error === 'object' &&
  error !== null &&
  'status' in error;

const isNoSavedListings =
  isFetchBaseQueryError(error) && error.status === 400;


  const listings = data?.data || [];
  const totalItems = listings.length;
  const totalPages = Math.ceil(totalItems / limit);
  const paginatedListings = listings.slice((page - 1) * limit, page * limit);

  const handleGotIt = async (listingId: string) => {
    setGotItLoadingId(listingId);
    router.push(`/user/listings/i-have-got-it/${listingId}`);
  };

  

  const handleRemoveFromProfile = async (listingId: string) => {
    setRemovingId(listingId);
    try {
      await removeListing(listingId).unwrap();
      toast.success('Listing removed from your profile!');
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || 'Failed to remove listing.');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="p-4">
      <ListingHeader heading="Saved Listings" buttons={navButtons} />
      {isNoSavedListings ? (
        <div className="text-center py-8">No saved listings found.</div>
      ) : error ? (
        <div className="text-center py-8">No saved listings found.</div>
      ) : paginatedListings.length > 0 ? (
        paginatedListings.map((listing: any) => (
          <div className='mb-5' key={listing.id}>
            <MegaListView
              listing={listing}
              buttons={[
                {
                  title: "I've Got it!",
                  onClick: () => handleGotIt(listing.id),
                  classes: 'bg-[var(--bright-green)] text-black font-bold py-2 rounded-lg w-full text-lg',
                  loading: gotItLoadingId === listing.id,
                },
                {
                  title: 'Remove from Profile',
                  onClick: () => handleRemoveFromProfile(listing.id),
                  classes: 'bg-white text-black hover:bg-gray-300 font-bold py-2 rounded-lg w-full text-lg border border-black',
                  loading: removingId === listing.id,
                },
              ]}
            />
          </div>
        ))
      ) : (
        <div className="text-center py-8">No saved listings found.</div>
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
    </div>
  );
};

export default SavedListings;