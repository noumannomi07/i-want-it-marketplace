"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useGetContactsQuery } from '@/app/store/services/api';
import Input from '@/app/components/Input';
import Pagination from '@/app/components/Pagination';
import Modal from '@/app/components/Modal';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Image from "next/image";
import { IoClose } from "react-icons/io5";
import PageLoader from '@/app/components/PageLoader';

interface Contact {
    id: number;
    fullname: string;
    email: string;
    phone: string;
    message: string;
    createdAt: string;
}

const AdminContactUs: React.FC = () => {
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const options = [10, 30, 50, 70, 100];

    // Debounce search
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedSearch(search), 500);
        return () => clearTimeout(handler);
    }, [search]);

    // RTK Query for contacts
    const { data: contactsData, isLoading, error, refetch } = useGetContactsQuery({ page, limit, q: debouncedSearch });
    const contacts = contactsData?.data?.contacts || [];
    const totalItems = contactsData?.data?.total || 0;
    const totalPages = Math.ceil(totalItems / limit);

    useEffect(() => {
        if (error) {
            toast.error("Something went wrong. Please try again later.");
        }
    }, [error]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const handleViewMessage = (contact: Contact) => {
        setSelectedContact(contact);
        setIsPopupOpen(true);
    };

    const closePopup = () => {
        setSelectedContact(null);
        setIsPopupOpen(false);
    };

    if (isLoading) return <PageLoader />;

    return (
        <div className="p-4">
            <div className="text-2xl sm:text-3xl font-bold mb-4 flex gap-3 justify-between items-center">
                <div></div>
                <span>All Contacts</span>
                <div></div>
            </div>
            <hr className="border-bright-green mt-6 border-2 w-full" />
            <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
                <div className="flex items-center justify-between flex-column flex-wrap md:flex-row space-y-4 md:space-y-0 pb-4 mt-3">
                    <Input
                        label={undefined}
                        value={search}
                        onChange={handleSearchChange}
                                            inputClassName=" bg-black border border-white rounded text-white ml-1"

                        placeholder="Search with contact name"
                    />
                </div>
                {isLoading ? (
                    <div className="flex justify-center items-center min-h-[300px]">
                        Loading...
                        {/* <Image
              src="/images/loaderLogo.gif"
              alt="logo"
              width={200}
              height={200}
            /> */}
                    </div>
                ) : (
              <table className="table border-2 border-[#343434] rounded w-full">
            <thead className="text-[#03F719] font-bold bg-[#343434] rounded">
                            <tr>
                                <th scope="col" className="text-start text-[16px] px-10 py-2">Name</th>
                                <th scope="col" className="text-start text-[16px] px-10 py-2">Email</th>
                                <th scope="col" className="text-start text-[16px] px-10 py-2">Message</th>
                                <th scope="col" className="text-start text-[16px] px-10 py-2">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contacts.map((contact: Contact) => (
                                <tr
                                    key={contact.id}
                                    className="border-b border-[#343434] dark:bg-gray-800 dark:border-gray-700 cursor-pointer hover:bg-[#1f2937] dark:hover:bg-gray-600 text-white"
                                    onClick={() => handleViewMessage(contact)}
                                >
                                    <td className="px-10 py-4">{contact.fullname}</td>
                                    <td className="px-10 py-4">{contact.email}</td>
                                    <td className="px-10 py-4 truncate max-w-xs">{contact.message}</td>
                                    <td className="px-10 py-4">{new Date(contact.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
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
                isOpen={isPopupOpen && !!selectedContact}
                onClose={closePopup}
                title="Contact Details"
                size="lg"
            >
                {selectedContact && (
                    <div>
                        <div className="flex justify-center">
                            <Image
                                src="/images/logo.png"
                                alt="I Have got it Logo"
                                width={190}
                                height={70}
                                className="cursor-pointer mb-[12px] max-w-[50%] md:max-w-[100%] lg:max-w-[100%] xl:max-w-[100%]"
                                  priority
                            />
                        </div>
                        <h2 className="text-xl font-semibold mb-4">Contact Details</h2>
                        <p><strong>Name:</strong> {selectedContact.fullname}</p>
                        <p>
                            <strong>Email:</strong>{' '}
                            <a href={`mailto:${selectedContact.email}`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {selectedContact.email}
                            </a>
                        </p>
                        <p className="mt-2"><strong>Message:</strong></p>
                        <p className="rounded mt-1 overflow-y-auto text-bright-green">{selectedContact.message}</p>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default AdminContactUs; 