"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Input from "@/app/components/Input";
import TextArea from "@/app/components/TextArea";
import Button from "@/app/components/Button";
import { useCreateListingMutation, useDetectAiContentMutation, useRewriteContentMutation } from "@/app/store/services/api";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { IoAddOutline, IoHeartOutline, IoListOutline, IoPersonOutline } from "react-icons/io5";
import UploadImageForm from "./components/UploadImageForm";
import ListingHeader from "@/app/components/ListingHeader";


interface Category {
  id: string;
  name: string;
  status: boolean;
}

const CreateListing = () => {
  const [pdfImage, setPdfImage] = useState<File | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCategoryName, setSelectedCategoryName] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [Rewrite, setRewrite] = useState(true);
  const [isRewriting, setIsRewriting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const [createListing] = useCreateListingMutation();
  const [rewriteContent] = useRewriteContentMutation();
  const [detectAiContent] = useDetectAiContentMutation();

  const filteredCategories = categories.filter(
    (item) =>
      item.status === true &&
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const navButtons = [
    { icon: <IoListOutline className="text-black text-xl" />, label: 'All', route: '/all-listings' },
    { icon: <IoPersonOutline className="text-black text-xl" />, label: 'User Saved', route: '/user/my-listings' },
    { icon: <IoHeartOutline className="text-black text-xl" />, label: 'Favorites', route: '/user/saved-listings' },
    { icon: <IoAddOutline className="text-black text-xl" />, label: 'Create', route: '/user/create-listing' },
  ];
  const getCategoriesList = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API}/categories/categoriesList`);
      const data = await res.json();
      setCategories(data?.data || []);
    } catch (error) {
      toast.error("Something went wrong please try again after sometime.");
    }
  };

  useEffect(() => {
    getCategoriesList();
  }, []);

  const handlePdfImageChange = useCallback((file: File | null) => {
    setPdfImage(file);
  }, []);

  const handleRewrite = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error("Title and description are required for rewriting");
      return;
    }
    setIsRewriting(true);
    try {
      const response = await rewriteContent({ title, description }).unwrap();
      if (response?.data?.correctedTitle || response?.data?.correctedDescription) {
        if (response?.data?.correctedTitle) setTitle(response?.data?.correctedTitle);
        if (response?.data?.correctedDescription) setDescription(response?.data?.correctedDescription);
        toast.success("Content has been rewritten");
      }
    } catch (error: any) {
      toast.error("Failed to rewrite content. Please try again.");
    } finally {
      setIsRewriting(false);
    }
  };

  const checkContentViolation = async (title: string, description: string) => {
    try {
      const level = process.env.NEXT_PUBLIC_SECURITY_LEVEL || "2";
      const response = await detectAiContent({ title, description, securityLevel: level }).unwrap();
      setRewrite(response.data.isValid);
      if (!response.data.isValid) {
        toast.error(response.data.reason);
        return false;
      }
      return true;
    } catch (error) {
      toast.error("Failed to check content. Please try again.");
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (!title.trim()) {
      toast.error("Item name is required.");
      setLoading(false);
      return;
    }
    if (title.length <= 15) {
      toast.error("Item name must be more than 15 characters.");
      setLoading(false);
      return;
    }
    if (title.length > 120) {
      toast.error("Item name must be less than 120 characters.");
      setLoading(false);
      return;
    }
    if (!selectedCategory) {
      toast.error("Category is required.");
      setLoading(false);
      return;
    }
    if (!description.trim()) {
      toast.error("Description is required.");
      setLoading(false);
      return;
    }
    if (description.length <= 20) {
      toast.error("Description must be more than 20 characters.");
      setLoading(false);
      return;
    }
    if (description.length > 500) {
      toast.error("Description must be less than 500 characters.");
      setLoading(false);
      return;
    }
    if (!pdfImage) {
      toast.error("Item Image is required.");
      setLoading(false);
      return;
    }
    try {
      const isValid = await checkContentViolation(title, description);
      if (!isValid) {
        setLoading(false);
        return;
      }
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("category", selectedCategory);
      if (pdfImage) {
        formData.append("featuredImage", pdfImage);
      }
      await createListing(formData).unwrap();
      toast.success(
        <div>
          List created successfully.
          <a
            href="/user/my-listings"
            className="underline text-dark-green font-bold"
            onClick={(e) => e.stopPropagation()}
          >
            Review Your Listing
          </a>
        </div>
      );
      setTitle("");
      setDescription("");
      setSelectedCategory("");
      setSelectedCategoryName("");
      setPdfImage(null);
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to create listing.");
    } finally {
      setLoading(false);
    }
  };

  // Dropdown close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="p-4 mb-5">
      <div className="container-fluid mx-1">
      <ListingHeader heading="Create Listing" buttons={navButtons} />
        
     <div className="flex flex-col items-center justify-center w-full mt-6">
  <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-6 w-full max-w-6xl">

    {/* Item I Want */}
    <label className="font-bold text-lg sm:text-xl lg:w-[50%] capitalize">Item I Want</label>
    <div>
      <Input
        placeholder="Enter Item Name"
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="w-full text-[18px]"
      />
      <div className="text-[var(--bright-green)] font-semibold text-sm">
        Note: <span className="text-white font-normal">Use a clear, specific title for what you're looking for.</span>
      </div>
    </div>

    {/* Category Picker */}
    <label className="font-bold text-xl">Pick your Category</label>
    <div className="flex flex-col gap-1 relative" ref={dropdownRef}>
      <div
        className="flex items-center bg-white text-black h-[45px] w-full cursor-pointer px-2 border border-gray-300"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="text-black text-[14px] font-semibold truncate">
          {selectedCategoryName ? selectedCategoryName : "Select Item Category"}
        </div>
      </div>
      {isOpen && (
        <div className="absolute w-full bg-white shadow-md border border-gray-300 mt-1 z-10">
          <div className="p-2">
            <input
              type="text"
              placeholder="Search category..."
              className="w-full border text-black border-gray-300 p-2 rounded"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <ul className="max-h-48 overflow-y-auto">
            {filteredCategories.length > 0 ? (
              filteredCategories.map((item) => (
                <li
                  key={item.id}
                  className="p-2 cursor-pointer text-black hover:bg-bright-green"
                  onClick={() => {
                    setSelectedCategory(item.id.toString());
                    setSelectedCategoryName(item.name);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                >
                  {item.name}
                </li>
              ))
            ) : (
              <li className="p-2 text-black">No categories found</li>
            )}
          </ul>
        </div>
      )}
    </div>

    {/* Description */}
    <label className="font-bold text-xl">Description and Details</label>
    <div className="flex flex-col gap-1">
      <TextArea
        className="w-full p-2 text-[15px]"
        placeholder="Enter Item Description"
        value={description}
        onChange={e => setDescription(e.target.value)}
        // --- AI Button Controls ---
        isShowAIButton={true}
        isRewrite={Rewrite}
        onRewrite={handleRewrite}
        isRewriting={isRewriting}
        // --- Optional: label, note, etc. ---
        label={undefined}
        note="Note:"
        noteText="Include detailed requirements and preferences."
      />
      {/* The rewrite button is now handled inside TextArea, so remove the separate Button here */}
    </div>

    {/* Upload Photo */}
  <div>
      <label className="font-bold text-xl">Upload Photo</label>
     <div className="text-white text-base">
        Please upload a picture of what you need<br />You can capture an image online.
      </div>
  </div>
    <div className="flex flex-col gap-1">
      <UploadImageForm onPdfImageChange={handlePdfImageChange} resetTrigger={!pdfImage} />
     
      <div className="text-[var(--bright-green)] font-semibold text-sm">
        Note: <span className="text-white font-normal">Upload clear, high-quality images for better clarity.</span>
      </div>
    </div>

    {/* Empty grid cell to align submit button to right */}
    <div></div>
    <div className="flex flex-row gap-4">
      <Button
        text="Submit"
        loading={loading}
        variant="success"
        className="mt-2"
        type="submit"
      />
    </div>
  </form>
</div>

      </div>
    </div>
  );
};

export default CreateListing; 