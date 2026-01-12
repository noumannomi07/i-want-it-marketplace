'use client';
import React, { useState, useEffect } from 'react';
import { useGetAllUsersQuery, useDeleteUserMutation, useToggleUserAccountMutation, useSendWarningEmailMutation, useSendUserWarningEmailMutation } from '@/app/store/services/api';
import Input from '@/app/components/Input';
import Button from '@/app/components/Button';
import Pagination from '@/app/components/Pagination';
import Modal from '@/app/components/Modal';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { IoIosWarning } from 'react-icons/io';
import { MdDelete } from 'react-icons/md';
import UserProfile from '@/app/components/UserProfile';
import PageLoader from '@/app/components/PageLoader';

interface User {
  id: string;
  name: string;
  fullname?: string;
  image?: string;
  listingCount: number;
  status: string;
  isActive: boolean;
  username: string;
  email: string;
  phonenumber?: string;
  state?: string;
}

const ManageUsers: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [warningEmailLoading, setWarningEmailLoading] = useState<{ [key: string]: boolean }>({});

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(handler);
  }, [search]);

  // RTK Query hooks
  const {
    data: usersData,
    error,
    isLoading,
  } = useGetAllUsersQuery({ page, limit, search });
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();
  const [toggleUserAccount] = useToggleUserAccountMutation();
  const [sendWarningEmail] = useSendUserWarningEmailMutation();

  // Filter and paginate on frontend
  const allUsers: User[] = usersData?.data || [];
  const filteredUsers = allUsers.filter(
    (user) =>
      user.username.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      user.email.toLowerCase().includes(debouncedSearch.toLowerCase())
  );
  const totalItems = filteredUsers.length;
  const totalPages = Math.ceil(totalItems / limit);
  const paginatedUsers = filteredUsers.slice(
    (page - 1) * limit,
    page * limit
  );

  // Reset to first page if search changes and current page is out of range
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages, page]);

  // Handlers
  const handleDelete = (user: User) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteUser(userToDelete.id).unwrap();
      toast.success('User deleted successfully');
      setShowDeleteModal(false);
      setUserToDelete(null);
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to delete user');
    }
  };

  const handleToggleUser = async (user: User) => {
    try {
      await toggleUserAccount(user.id).unwrap();
      toast.success('User status updated');
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to update user status');
    }
  };

  const handleSendWarningEmail = async (user: any) => {
    console.log(user, 'user')
    setWarningEmailLoading((prev) => ({ ...prev, [user.username]: true }));
    try {
      await sendWarningEmail({recieverEmail: user.email, username: user.username }).unwrap();
      toast.success('Warning email sent successfully');
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to send warning email');
    } finally {
      setWarningEmailLoading((prev) => ({ ...prev, [user.username]: false }));
    }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="p-4">
      <div className="text-2xl sm:text-3xl font-bold mb-4 flex gap-3 justify-between items-center">
        <div>

        </div>
        <span>All Users</span>
<div>

</div>
      </div>
      <hr className="border-bright-green border-2 w-full" />
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <div className="flex items-center justify-between flex-column flex-wrap md:flex-row space-y-4 md:space-y-0 pb-4 mt-3">
          <Input
            label={undefined}
            value={search}
            onChange={e => setSearch(e.target.value)}
            inputClassName="w-80 bg-[#000000] border border-white rounded text-white ml-1"
            placeholder="Search with username or email"
          />
   
        </div>
            <table className="table border-2 border-[#343434] rounded w-full">
            <thead className="text-[#03F719] font-bold bg-[#343434] rounded">
            <tr>
              <th scope="col" className="text-start text-[16px] px-10 py-2">Users</th>
              <th scope="col" className="text-start text-[16px] px-10 py-2">State</th>
              <th scope="col" className="text-start text-[16px] px-10 py-2">Total Listing</th>
              <th scope="col" className="text-start text-[16px] px-10 py-2">Status</th>
              <th scope="col" className="text-center text-[16px] px-10 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!isLoading && paginatedUsers.length === 0 && (
              <tr><td colSpan={5} className="text-center py-4">No users found.</td></tr>
            )}
            {!isLoading && paginatedUsers.map((user) => (
              <tr key={user.id} className="border-b border-[#343434] dark:bg-gray-800 dark:border-gray-700 hover:bg-[#1f2937] dark:hover:bg-gray-600 text-white">
                <td className="flex items-center px-6 py-2 whitespace-nowrap text-white">
                  <UserProfile
                    userid={user.id}
                    username={user.username}
                    fullName={user.fullname}
                    email={user.email}
                    showDeleteButton={false}
                  />
                </td>
                <td className="px-10 py-2">{user?.state}</td>
                <td className="px-10 py-2">({user.listingCount})</td>
                <td className="px-10 py-2">
                  <div
                    className="flex items-center cursor-pointer"
                    onClick={() => handleToggleUser(user)}
                  >
                    <div className={`h-2.5 w-2.5 rounded-full ${user.isActive ? 'bg-bright-green' : 'bg-red-800'} me-2`}></div>
                    {user.isActive ? 'Activated' : 'Restricted'}
                  </div>
                </td>
                <td className="px-6 py-0">
                  <div className="flex justify-end items-center gap-2">
                    <Button
                      icon={<IoIosWarning />}
                      text="Send Warning Email"
                      variant="danger"
                      loading={warningEmailLoading[user.username]}
                      className="lg:text-sm"
                      onClick={() => handleSendWarningEmail(user)}
                    />
                    <Button
                      icon={<MdDelete />}
                      text="Delete"
                      variant="delete"
                      loading={isDeleting && userToDelete?.id === user.id}
                      className="lg:text-sm"
                      onClick={() => handleDelete(user)}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete User"
        size="sm"
      >
        <div className="mb-4">Are you sure you want to delete this user?</div>
        <div className="flex w-full justify-end gap-2">
          <Button text="Cancel" variant="danger" onClick={() => setShowDeleteModal(false)} />
          <Button text={'Delete'} variant="delete" loading={isDeleting} onClick={handleConfirmDelete} disabled={isDeleting} />
        </div>
      </Modal>
    </div>
  );
};

export default ManageUsers;