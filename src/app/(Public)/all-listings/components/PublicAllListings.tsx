'use client'
import React, { useEffect, useState } from 'react';
import { useGetAllListingsQuery } from '@/app/store/services/api';
import MegaListView from '@/app/components/MegaListView';
import Modal from '@/app/components/Modal';
import Pagination from '@/app/components/Pagination';
import PageLoader from '@/app/components/PageLoader';
import { useRouter } from 'next/navigation';
import { IoListOutline, IoPersonOutline, IoHeartOutline, IoAddOutline } from 'react-icons/io5';
import ListingHeader from '@/app/components/ListingHeader';
import { useSelector } from 'react-redux';
import { useSaveListingMutation, useFetchSavedListingsQuery, useRemoveListingMutation } from '@/app/store/services/api';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const PublicAllListings = () => {
  // Fetch all listings (large limit for frontend pagination)
  const { data, isLoading, error, refetch } = useGetAllListingsQuery({ page: 1, limit: 10 });
  const [showModal, setShowModal] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const router = useRouter();
  const user = useSelector((state: any) => state.user.user);
  const [saveListing] = useSaveListingMutation();
  const [removeListing] = useRemoveListingMutation();
  const { data: savedData, refetch: refetchSaved } = useFetchSavedListingsQuery(undefined, { skip: !user });
  const [savingId, setSavingId] = useState<string | null>(null);
  const [gotItLoadingId, setGotItLoadingId] = useState<string | null>(null);

  const handleButtonClick = () => setShowModal(true);
  const handleLogin = () => {
    setShowModal(false);
    router.push('/login');
  };
  useEffect(()=>{
    refetch()
window.scrollTo(0,0)
  },[page, limit])

  if (isLoading) return <div className="text-center py-8"><PageLoader/></div>;
  if (error) return <div className="text-center py-8 text-red-500">Error loading listings.</div>;

  const listings = data?.data || [];
  const totalItems = listings.length;
  const totalPages = Math.ceil(totalItems / limit);
  const paginatedListings = listings.slice((page - 1) * limit, page * limit);

  const navButtons = [
    { icon: <IoListOutline className="text-black text-xl" />, label: 'All', route: '/all-listings' },
    { icon: <IoPersonOutline className="text-black text-xl" />, label: 'User Saved', route: '/user/my-listings' },
    { icon: <IoHeartOutline className="text-black text-xl" />, label: 'Favorites', route: '/user/saved-listings' },
    { icon: <IoAddOutline className="text-black text-xl" />, label: 'Create', route: '/user/create-listing' },
  ];

  const handleGotIt = async (listingId: string) => {
    if (user) {
      setGotItLoadingId(listingId);
      router.push(`/user/listings/i-have-got-it/${listingId}`);
      // Optionally, you can reset loading after navigation if needed
      // setGotItLoadingId(null);
    } else {
      setShowModal(true);
    }
  };

  const savedListings = savedData?.data || [];
  const isSaved = (id: string) => savedListings.some((item: any) => item.id === id);

  const handleSaveToProfile = async (listingId: string) => {
    if (user) {
      setSavingId(listingId);
      try {
        await saveListing(listingId).unwrap();
        toast.success('Listing saved to your profile!');
        refetchSaved();
      } catch (err: any) {
        toast.error(err?.data?.message || err?.message || 'Failed to save listing.');
      } finally {
        setSavingId(null);
      }
    } else {
      setShowModal(true);
    }
  };

  const handleRemoveFromProfile = async (listingId: string) => {
    if (user) {
      setSavingId(listingId);
      try {
        await removeListing(listingId).unwrap();
        toast.success('Listing removed from your profile!');
        refetchSaved();
      } catch (err: any) {
        toast.error(err?.data?.message || err?.message || 'Failed to remove listing.');
      } finally {
        setSavingId(null);
      }
    } else {
      setShowModal(true);
    }
  };
  

  return (
    <div className="p-4">
      <ListingHeader heading="All Listings" buttons={navButtons} />
      {paginatedListings.length > 0 ? (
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
                  title: isSaved(listing.id) ? 'Remove from Profile' : 'Save to Profile',
                  onClick: () => isSaved(listing.id)
                    ? handleRemoveFromProfile(listing.id)
                    : handleSaveToProfile(listing.id),
                  classes: isSaved(listing.id)
                    ? 'bg-white text-black hover:bg-gray-300 font-bold py-2 rounded-lg w-full text-lg border border-black'
                    : 'bg-white text-black hover:bg-gray-300 font-bold py-2 rounded-lg w-full text-lg border border-black',
                  loading: savingId === listing.id,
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

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
        <div className="p-6 text-center">
          <h2 className="text-xl font-bold mb-2">Login Required</h2>
          <p className="mb-4">You have to login first to proceed to the next step.</p>
          <button
            className="bg-[var(--bright-green)] text-black font-bold py-2 px-6 rounded-lg mr-2"
            onClick={handleLogin}
          >
            Go to Login
          </button>
          <button
            className="bg-gray-200 text-black font-bold py-2 px-6 rounded-lg"
            onClick={() => setShowModal(false)}
          >
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default PublicAllListings;