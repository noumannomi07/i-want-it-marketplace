"use client";
import Image from "next/image";
import { ChangeEvent, FC, useCallback, useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import { toast } from "react-toastify";
import { CiTrash } from "react-icons/ci";
import { FaPlus } from "react-icons/fa";
import { FiCamera } from "react-icons/fi";

const MAX_FILE_SIZE = 5120; // 5MB

interface UploadImageFormProps {
  onPdfImageChange: (file: File | null) => void;
  resetTrigger?: boolean;
  initialImage?: string; // <-- Add this line
}

const UploadImageForm: FC<UploadImageFormProps> = ({
  onPdfImageChange,
  resetTrigger,
  initialImage, // <-- Add this line
}) => {
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialImage || null); // <-- initialize with initialImage
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const webcamRef = useRef<Webcam>(null);

  const handleRemoveImage = useCallback(() => {
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
      setImage(null);
      setPreviewUrl(null);
      onPdfImageChange(null);
    }
  }, [onPdfImageChange]);

  const handleClick = useCallback(() => {
    imageInputRef.current?.click();
  }, []);

  const checkImageSize = useCallback((image: File) => {
    const imageSizeInKb = image.size / 1024;
    return imageSizeInKb > MAX_FILE_SIZE;
  }, []);

  const handleImageChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (event.target.files && event.target.files[0]) {
        const img = event.target.files[0];
        if (checkImageSize(img)) {
          toast.error(`Image should not be greater than 5 MB`);
          return;
        }
        setImage(img);
        onPdfImageChange(img);
      }
    },
    [checkImageSize, onPdfImageChange]
  );

  const captureFromCamera = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const screenshot = webcamRef.current?.getScreenshot();
    if (screenshot) {
      fetch(screenshot)
        .then((res) => res.blob())
        .then((blob) => {
          const file = new File([blob], "captured_image.jpg", {
            type: "image/jpeg",
          });
          if (checkImageSize(file)) {
            toast.error("Captured image is too large (over 5MB)");
            return;
          }
          setImage(file);
          onPdfImageChange(file);
          setPreviewUrl(screenshot);
          setIsCameraOpen(false);
        })
        .catch((error) => {
          toast.error("Failed to capture image");
        });
    }
  }, [checkImageSize, onPdfImageChange]);

  const handleDevices = useCallback((mediaDevices: MediaDeviceInfo[]) => {
    const videoDevices = mediaDevices.filter(({ kind }) => kind === "videoinput");
    setDevices(videoDevices);
  }, []);

  const switchCamera = useCallback(() => {
    setFacingMode(prev => prev === "user" ? "environment" : "user");
  }, []);

  useEffect(() => {
    if (image) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(image);
    } else if (initialImage) {
      setPreviewUrl(initialImage);
    } else {
      setPreviewUrl(null);
    }
  }, [image, initialImage]);

  // Show initialImage if no file is selected
  useEffect(() => {
    if (!image && initialImage) {
      setPreviewUrl(initialImage);
    }
    // If image is removed, previewUrl will be set to null by handleRemoveImage
  }, [initialImage, image]);



  useEffect(() => {
    if (resetTrigger) {
      handleRemoveImage();
    }
  }, [resetTrigger, handleRemoveImage]);

  return (
    <>
      <div className="flex items-center gap-4">
        {previewUrl ? (
          <div className="relative w-fit group" onClick={handleRemoveImage}>
            <Image
              src={previewUrl}
              alt="profile image"
              width={188}
              height={188}
              className="object-cotain rounded-md flex self-center w-[188px] h-[188px]"
            />
            <div className="absolute top-0 bottom-0 left-0 right-0 items-center justify-center hidden cursor-pointer group-hover:flex">
              <CiTrash size={30} color="red" />
            </div>
          </div>
        ) : (
          <div
            className="w-[188px] h-[188px] rounded-md flex items-center justify-center cursor-pointer bg-gray-50"
            onClick={handleClick}
          >
            <div className="text-center flex flex-col items-center">
              <FaPlus className="text-center" size={50} color="#03F719" />
              <div className="text-black text-center font-bold">
                Upload Photo
              </div>
            </div>
          </div>
        )}

        <div
          className="w-[188px] h-[188px] rounded-md flex items-center justify-center cursor-pointer bg-gray-50"
          onClick={() => setIsCameraOpen(true)}
        >
          <div className="text-center flex flex-col items-center">
            <FiCamera
              size={50}
              className="cursor-pointer text-6xl text-bright-green hover:text-green-700"
              onClick={() => setIsCameraOpen(true)}
              title="Capture using Camera"
            />
            <div className="text-black text-center font-bold">
              Capture Photo
            </div>
          </div>
        </div>
        <input
          ref={imageInputRef}
          hidden
          type="file"
          name="profileImage"
          accept=".png, .jpg, .jpeg, .heic"
          onChange={handleImageChange}
        />
      </div>
      {/* Camera Modal */}
      {isCameraOpen && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-80 flex flex-col items-center justify-center">
          <Webcam
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            className="rounded-lg "
            videoConstraints={{
              facingMode: facingMode,
              width: { ideal: 1920 },
              height: { ideal: 1080 }
            }}
          />
          <div className="flex mt-4 gap-4">
            {devices.length > 1 && (
              <button
                type="button"
                onClick={switchCamera}
                className="bg-blue-500 text-white px-4 py-2 rounded"
              >
                Switch Camera
              </button>
            )}
            <button
              type="button"
              onClick={captureFromCamera}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Capture
            </button>
            <button
              type="button"
              onClick={() => setIsCameraOpen(false)}
              className="bg-red-500 text-white px-4 py-2 rounded"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default UploadImageForm; 