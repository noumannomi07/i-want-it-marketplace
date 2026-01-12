"use client";
import React, { useState } from "react";
import Share from "./Share";
import Image from "next/image";
import Lightbox from "react-image-lightbox";
import UserProfile from "./UserProfile";
import Button from "./Button";
import { usePathname, useRouter } from "next/navigation";
import { useSelector } from "react-redux";

interface LightboxData {
  imageURL: string;
}
interface ButtonProps {
  key?: any;
  onClick: () => void | Promise<void>;
  title: string;
  classes?: string;
  type?: any;
  loading?: any;
}

interface MegaListViewProps {
  listing: {
    id?: string;
    featuredImage: string;
    title: string;
    description: string;
    listingPostedBy?: any;
    isApprovedByAdmin?: any;
    type?: any;
    slug?: any;
  };
  showDeleteButton?: boolean;
  onDelete?: () => void;
  buttons?: ButtonProps[];
  onViewDetail?: () => void;
}

const MegaListView = ({ listing, showDeleteButton, onDelete, buttons, onViewDetail }: MegaListViewProps) => {
  // use listing and showDeleteButton here
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxData, setLightboxData] = useState<LightboxData>({
    imageURL: "",
  });
  const router = useRouter();
  const UserRole = useSelector((state: any) => state?.user?.user?.role);
const pathname = usePathname();
  const {
    id,
    featuredImage,
    title,
    description,
    isApprovedByAdmin,
    listingPostedBy,
    type,
    slug,
  } = listing;

  const openLightbox = (attachmentFile: string | undefined) => {
    if (attachmentFile) {
      setLightboxData({ imageURL: attachmentFile });
      setLightboxOpen(true);
    }
  };

  const handleViewList = () => {
    if (onViewDetail) {
      onViewDetail();
    } else {
      router.push(`/listings/${slug}`);
    }
  };

  return (

    <div className="bg-[#212121] mx-auto border-bright-green border rounded-sm text-gray-700 mb-0.5 h-30 w-full sm:w-[75%] md:w-full">

      <div className="flex lg:flex-row items-center p-3 md:border-l-8 border-bright-green cursor-pointer overflow-x-auto max-w-full">
        {/* old code is available in text file in documents */}
        {/* Image Section */}
        <div
          onClick={handleViewList}
          className="space-y-1 lg:border-r lg:pr-3 flex-shrink-0"
        >
          <Image
            width={100}
            height={100}
            src={
              featuredImage ||
              "https://iwiygi-assets.s3.amazonaws.com/not_found_image.png"
            }
            alt="No Image"
            // className="w-full h-[250px] lg:w-[120px] lg:h-[120px] object-cover rounded-md"
            className="w-[120px] h-[120px] object-cover rounded-md"

            // layout="fill"
            onClick={() => openLightbox(featuredImage)}
          />
          {lightboxOpen && (
            <Lightbox
              mainSrc={lightboxData.imageURL}
              onCloseRequest={() => setLightboxOpen(false)}
              imageCaption="Attachment"
              enableZoom={true}
              imagePadding={50}
            />
          )}
        </div>
        <div onClick={handleViewList} className="flex-1 min-w-[250px]">

          {/* <div className="flex-1 mb-5 lg:mb-0 w-full" onClick={handleViewList}> */}
          <div className="ml-3 space-y-1 pr-3">
            <div className="leading-6 font-normal capitalize text-bright-green text-md text-xs lg:text-sm">
              Listing # : {id}
            </div>
            <div className="leading-6 font-normal text-xs lg:text-sm capitalize text-white">
              <span className="text-bright-green">Listing Posted By: </span> {listingPostedBy?.username}

            </div>
            <div className="leading-6 font-normal capitalize text-white text-xl truncate">

              {title.length > 40
                ? `${title.slice(0, 40)}...`
                : title}
            </div>
            {/* <div className="text-sm leading-4 font-[200] capitalize text-white line-clamp-2 text-ellipsis">
              {description}
            </div> */}
            <div className="text-sm leading-4 break-words capitalize text-white font-[200]">
              {description.length > 60
                ? `${description.slice(0, 60)}...`
                : description || ''}
            </div>
          </div>
        </div>

     {pathname === '/user/my-listings' && UserRole == 'user' && (
          <div className="lg:border-r pr-3">
            <div>
              <div className="ml-3 my-3 border-gray-200 border-2 bg-gray-300 p-1">
                <div className="text-xs leading-4 font-medium">
                  Listing Status
                </div>
                <div className="text-center text-xs leading-4 font-semibold text-gray-800">
                  {isApprovedByAdmin ? 'Approved' : 'Pending'}
                </div>
              </div>
            </div>
          </div>
        )}
        <div className="lg:border-r px-3 md:min-w-[300px] md:max-w-[300px] ">
          <div>
            {!UserRole || UserRole === "user" ? (
              <Share />
            ) : (
              <UserProfile
                userid={listingPostedBy.id}
                username={listingPostedBy.username}
                fullName={listingPostedBy.fullname}
                email={listingPostedBy.email}
                showDeleteButton={showDeleteButton}
                onDelete={onDelete}
              />
            )}
          </div>
        </div>

        {/* <div className="lg:ml-3 md:my-5 p-1 w-full lg:w-60 flex flex-col gap-2"> */}
        <div className="lg:ml-3 p-1 flex-shrink-0 flex flex-col gap-2 lg:w-60">
          {buttons?.map((button, index) => (
            <Button
              key={index}
              text={`${button.title}`}
              onClick={button.onClick}
              className={button.classes}
              type={button.type}
              loading={button.loading}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MegaListView;