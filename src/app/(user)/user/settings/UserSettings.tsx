"use client";

import { useState } from "react";
import { useGetUserQuery } from '@/app/store/services/api';
import { IoArrowBackSharp } from "react-icons/io5";
import { useRouter } from "next/navigation";
import ContactInformation from "./components/ContactInformation";
import ShippingAddress from "./components/ShippingAddress";
import UpdatePassword from "./components/UpdatePassword";
import StripePayout from "./components/StripePayout";

const UserSettings = () => {
    const [activeTab, setActiveTab] = useState<string>("contactInformation");
    const { data, isLoading, error } = useGetUserQuery('');
    const userDetail = data?.data || {};
    const router = useRouter()
    return (
        <>
            <div className="p-3">
                <div className="bg-black border-2 border-bright-green p-2 lg:p-8">
                    <div className="container-fluid mx-3">
                        <div className="text-2xl sm:text-3xl font-bold  mb-4 flex gap-3 justify-between items-center mt-3">
                            <div>
                                <button
                                    onClick={() => {
                                        if (window.history.length > 1) {
                                            router.back();
                                        } else {
                                            router.push('/');
                                        }
                                    }}
                                    className="rounded-md cursor-pointer bg-bright-green p-2 z-50 border border-transparent text-center text-sm text-black transition-all shadow-sm hover:shadow-lg focus:bg-dark-green focus:shadow-none active:bg-dark-green hover:bg-dark-green active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
                                    aria-label="Go Back"
                                >
                                    <IoArrowBackSharp />
                                </button>
                            </div>
                            <span>My Profile Settings</span>
                            <div></div>
                        </div>
                        <div className="flex justify-center">
                            <div className="flex flex-col md:flex-row mb-4">
                                <button
                                    onClick={() => setActiveTab("contactInformation")}
                                    className={`px-8 py-2 cursor-pointer border-2 font-bold  lg:rounded-tl-lg lg:rounded-bl-lg ${activeTab === "contactInformation"
                                        ? "bg-bright-green text-black border-black"
                                        : "bg-gray-800 text-white border-transparent"
                                        }`}
                                >
                                    Contact Information
                                </button>

                                <button
                                    onClick={() => setActiveTab("shippingAddress")}
                                    className={`px-8 py-2 cursor-pointer border-2 font-bold  ${activeTab === "shippingAddress"
                                        ? "bg-bright-green text-black border-black"
                                        : "bg-gray-800 text-white border-transparent"
                                        }`}
                                >
                                    Shipping Address
                                </button>
                                <button
                                    onClick={() => setActiveTab("updatePassword")}
                                    className={`px-8 py-2 cursor-pointer border-2 font-bold  ${activeTab === "updatePassword"
                                        ? "bg-bright-green text-black border-black"
                                        : "bg-gray-800 text-white border-transparent"
                                        }`}
                                >
                                    Update Password
                                </button>
                                <button
                                    onClick={() => setActiveTab("payout")}
                                    className={`px-8 py-2 cursor-pointer border-2 font-bold  lg:rounded-tr-lg lg:rounded-br-lg ${activeTab === "payout"
                                        ? "bg-bright-green text-black border-black"
                                        : "bg-gray-800 text-white border-transparent"
                                        }`}
                                >
                                    Payout / Stripe
                                </button>

                            </div>
                        </div>
                    </div>
                    {activeTab === "contactInformation" && (
                        <ContactInformation userDetail={userDetail} />
                    )}
                    {activeTab === "shippingAddress" && (
                        <ShippingAddress userDetail={userDetail} />
                    )}
                    {activeTab === "updatePassword" && <UpdatePassword />}

                    {activeTab === "payout" && (
                        <StripePayout userDetail={userDetail} />
                    )}
                </div>
            </div>
        </>
    );
};

export default UserSettings