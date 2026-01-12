"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSelector } from "react-redux";
import Image from "next/image";
import TextArea from "@/app/components/TextArea";
import Input from "@/app/components/Input";
import Button from "@/app/components/Button";
import PageLoader from "@/app/components/PageLoader";
import { useFetchListingByIdQuery, useSendInitialMessageMutation, useDetectAiContentMutation } from "@/app/store/services/api";
import Lightbox from "react-image-lightbox";
import "react-image-lightbox/style.css";
import { toast } from "react-toastify";
import { RxCross2 } from "react-icons/rx";

const MAX_IMAGES = 5;

export default function GotItPage() {
    const router = useRouter();
    const params = useParams();
    const listingId = params?.id as string;
    const user = useSelector((state: any) => state.user.user);

    // Auth protection
    useEffect(() => {
        if (!user) router.replace("/login");
    }, [user, router]);

    // Fetch listing
    const { data: listingData, isLoading: isListingLoading } = useFetchListingByIdQuery(listingId, { skip: !listingId });
    const listing = listingData?.data;

    // Form state
    const [offerPrice, setOfferPrice] = useState("");
    const [shippingPrice, setShippingPrice] = useState("");
    const [isFreeShipping, setIsFreeShipping] = useState(false);
    const [message, setMessage] = useState("");
    const [images, setImages] = useState<(string | null)[]>(Array(MAX_IMAGES).fill(null));
    const [rawFiles, setRawFiles] = useState<File[]>([]);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(0);

    // RTK Query mutation
    const [sendInitialMessage] = useSendInitialMessageMutation();
    const [detectAiContent] = useDetectAiContentMutation();
    const [loading, setLoading] = useState(false);

    // Handle image selection (up to 5 at once)
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files ? Array.from(e.target.files).slice(0, MAX_IMAGES) : [];
        const newImages = [...images];
        const newRawFiles = [...rawFiles];
        files.forEach((file, idx) => {
            const reader = new FileReader();
            reader.onload = () => {
                newImages[idx] = reader.result as string;
                setImages([...newImages]);
            };
            reader.readAsDataURL(file);
            newRawFiles[idx] = file;
        });
        setRawFiles(newRawFiles.slice(0, MAX_IMAGES));
    };

    const handleRemoveImage = (idx: number) => {
        const newImages = [...images];
        const newRawFiles = [...rawFiles];
        newImages[idx] = null;
        newRawFiles[idx] = undefined as any;
        setImages(newImages);
        setRawFiles(newRawFiles);
    };

    // Form submit
    const handleSubmit = async () => {
        if (!offerPrice.trim()) return toast.error("Please enter your offer price.");
        if (!shippingPrice.trim()) return toast.error("Please enter shipping price.");
        if (!message.trim()) return toast.error("Please enter a message before submitting.");
        if (!rawFiles.length) return toast.error("Please upload at least one image.");
        if (!listing) return toast.error("Listing not found.");
        setLoading(true);
        try {
            // 1. Detect AI content first
            const level = process.env.NEXT_PUBLIC_SECURITY_LEVEL || "2";
            const aiResult = await detectAiContent({
                title: `${offerPrice} ${shippingPrice}`,
                description: message,
                securityLevel: level,
            }).unwrap();
            if (aiResult?.data?.reason && !aiResult?.data?.isValid) {
                toast.error(aiResult.data.reason);
                setLoading(false);
                return;
            }
            // 2. If valid, send the message
            const formData = new FormData();
            rawFiles.forEach((file, idx) => {
                if (file) formData.append("images", file, `image${idx}.jpg`);
            });
            formData.append("message", message);
            formData.append("offerPrice", offerPrice);
            formData.append("shippingPrice", shippingPrice);
            formData.append("listingId", listingId);
            formData.append("parent", String(0));
            formData.append("isSeller", String(true));
            formData.append("isBuyer", String(false));
            formData.append("recieverUserId", String(listing?.listingPostedBy?.id));
            await sendInitialMessage(formData).unwrap();
            toast.success("Message sent successfully!");
            router.push("/listings/search");
        } catch (error: any) {
            toast.error(error?.data?.message || error?.message || "Failed to send message.");
        } finally {
            setLoading(false);
        }
    };
console.log('first', listing)
    if (isListingLoading) return <PageLoader />;
    if (!listing) return <div className="text-center text-red-500 py-8">Listing not found.</div>;

    return (
     <>
        <div className="p-4 border-2 border-bright-green bg-black m-4">
            {/* Listing Info */}
            <div className="bg-[#222] border-2 border-bright-green rounded mb-6 p-4 flex items-center gap-4">
                <div className="flex-shrink-0">
                    <Image
                        src={listing?.featuredImage || "/images/logo.png"}
                        alt="No Image"
                        width={120}
                        height={120}
                        className="w-[120px] h-[120px] rounded-md object-cover border border-bright-green"
                    />
                </div>
                <div className="flex-1">
                    <div className="text-2xl font-bold text-white mb-1">{listing?.title}</div>
                    <div className="text-white text-base font-normal">{listing?.description}</div>
                </div>
            </div>

            {/* Form Box */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 w-full p-4">

                {/* LEFT COLUMN — col-span-3 */}
                <div className="col-span-12 md:col-span-2 flex flex-col gap-8">
                    {/* Free Shipping Checkbox */}
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isFreeShipping}
                            onChange={() => {
                                setIsFreeShipping(!isFreeShipping);
                                setShippingPrice(!isFreeShipping ? "0" : "");
                            }}
                            className="w-5 h-5"
                        />
                        <span className="text-white font-bold text-sm">Click Here to offer Free Shipping</span>
                    </div>

                    {/* Zip Code Info + Calculate Button */}
                    <div className="text-white text-sm leading-6">
                        Use this destination zip Code{" "}
                        <span className="text-bright-green font-bold text-lg">{listing?.listingPostedBy?.zipCode}</span>{" "}
                        to Estimate Shipping & Insurance.
                        <br />
                        <button
                            className="bg-yellow-400 text-black font-bold px-4 py-2 rounded mt-2"
                            type="button"
                        >
                            Calculate Shipping
                        </button>
                    </div>
                </div>

                {/* RIGHT COLUMN — col-span-9 */}
                <div className="col-span-12 md:col-span-10 flex flex-col gap-6">
                    {/* OFFER PRICE */}
                    <div className="flex flex-col lg:flex-row items-start gap-1 lg:gap-4">
                        <label className="text-white text-lg sm:text-xl font-bold w-80">Offer Price</label>
                        <div className="flex flex-col flex-1">
                            <Input
                                value={offerPrice}
                                onChange={e => setOfferPrice(e.target.value.replace(/[^0-9.]/g, ""))}
                                placeholder="$ 0.00"
                                inputClassName="text-black"
                                className="w-full"
                            />
                            <div className="flex gap-2">

                                <span className="text-bright-green font-bold text-sm">Note:</span>
                                <span className="text-white text-sm">Please add your offer price so the buyer knows your proposal.</span>
                            </div>
                        </div>

                    </div>

                    {/* SHIPPING PRICE */}
                    <div className="flex flex-col lg:flex-row items-start gap-1 lg:gap-4">
                        <label className="text-white font-bold text-lg sm:text-xl  w-80">Shipping & Insurance</label>
                        <div className="flex flex-col flex-1">
                            <Input
                                value={shippingPrice}
                                onChange={e => setShippingPrice(e.target.value.replace(/[^0-9.]/g, ""))}
                                placeholder="$ 0.00"
                                inputClassName="text-black"
                                className="w-full"
                                disabled={isFreeShipping}
                            />
                            <div className="flex gap-2">

                                <span className="text-bright-green font-bold text-sm">Note:</span>
                                <span className="text-white text-sm">Please add your shipping & insurance price.</span>
                            </div>
                        </div>
                    </div>

                    {/* MESSAGE */}
                    <div className="flex flex-col lg:flex-row items-start gap-1 lg:gap-4">
                        <label className="text-white font-bold text-lg sm:text-xl  w-80">Message</label>
                        <div className="flex flex-col flex-1">
                            <TextArea
                                value={message}
                                onChange={e => setMessage(e.target.value)}
                                placeholder="Enter Your Message"
                                className="text-black w-full"
                            />
                            <div className="flex mt-1 gap-2">

                                <span className="text-bright-green font-bold text-sm">Note:</span>
                                <span className="text-white text-sm">Clearly mention key specifications, condition, and included accessories.</span>
                            </div>
                        </div>
                    </div>

                    {/* IMAGE UPLOAD SECTION */}
                    <div className="flex flex-col lg:flex-row items-start gap-1 lg:gap-4">
                        <label className="text-white font-bold  w-80">Upload Images</label>
                        <div className="flex flex-col flex-1">

                            <div className="flex gap-4 flex-wrap">
                                {Array.from({ length: 5 }).map((_, idx) => (
                                    <div
                                        key={idx}
                                        className="border-2 border-dashed border-gray-400 w-[140px] h-[140px] flex flex-col items-center justify-center relative bg-[#444]"
                                    >
                                        {images[idx] ? (
                                            <>
                                                <Image
                                                    src={images[idx] as string}
                                                    alt={`Uploaded ${idx + 1}`}
                                                    width={120}
                                                    height={120}
                                                    className="object-cover w-full h-full rounded cursor-pointer"
                                                    onClick={() => {
                                                        setLightboxIndex(idx);
                                                        setLightboxOpen(true);
                                                    }}
                                                />
                                                <button
                                                    className="absolute top-1 right-1 bg-black bg-opacity-60 rounded-full text-white p-1"
                                                    onClick={() => handleRemoveImage(idx)}
                                                    type="button"
                                                >
                                                    <RxCross2/>
                                                </button>
                                            </>
                                        ) : (
                                            <label
                                                className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
                                                htmlFor={`upload-image-${idx}`}
                                            >
                                                <span className="text-white font-bold text-xs italic">UPLOAD IMAGE</span>
                                                <input
                                                    id={`upload-image-${idx}`}
                                                    type="file"
                                                    accept="image/*"
                                                    style={{ display: "none" }}
                                                    disabled={loading}
                                                    onChange={e => {
                                                        if (e.target.files && e.target.files[0]) {
                                                            const file = e.target.files[0];
                                                            const reader = new FileReader();
                                                            reader.onload = () => {
                                                                const newImages = [...images];
                                                                const newRawFiles = [...rawFiles];
                                                                newImages[idx] = reader.result as string;
                                                                newRawFiles[idx] = file;
                                                                setImages(newImages);
                                                                setRawFiles(newRawFiles);
                                                            };
                                                            reader.readAsDataURL(file);
                                                        }
                                                    }}
                                                />
                                            </label>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="flex mt-1 gap-2">
                                <span className="text-bright-green font-bold text-sm">Note:</span>
                                <span className="text-white text-sm mb-2">
                                    Upload 5 clear photos of front, back, side, close-up of features, and any imperfections for transparency.
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>



            <div className="flex justify-center">
                <Button
                    type="button"
                    text={"Send Message"}
                    loading={loading}
                    onClick={handleSubmit}
                    disabled={loading}
                    className=" bg-bright-green text-black font-bold py-2 rounded-lg text-lg"
                />
            </div>
            {lightboxOpen && (
                <Lightbox
                    mainSrc={images[lightboxIndex] || listing?.featuredImage || "/images/logo.png"}
                    nextSrc={images[(lightboxIndex + 1) % 5] || ""}
                    prevSrc={images[(lightboxIndex + 4) % 5] || ""}
                    onCloseRequest={() => setLightboxOpen(false)}
                    onMovePrevRequest={() => setLightboxIndex((lightboxIndex + 4) % 5)}
                    onMoveNextRequest={() => setLightboxIndex((lightboxIndex + 1) % 5)}
                />
            )}
        </div>
     
     </>
    );
}