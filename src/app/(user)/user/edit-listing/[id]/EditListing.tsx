'use client'
import React, { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Input from '@/app/components/Input';
import TextArea from '@/app/components/TextArea';
import Button from '@/app/components/Button';
import UploadImageForm from '../../create-listing/components/UploadImageForm';
import { useFetchListingByIdQuery, useUpdateListingMutation, useRewriteContentMutation, useDetectAiContentMutation, useGetNormalCategoriesQuery } from '@/app/store/services/api';
import { toast } from 'react-toastify';
import PageLoader from '@/app/components/PageLoader';
import ListingHeader from '@/app/components/ListingHeader';
import { IoAddOutline, IoHeartOutline, IoListOutline, IoPersonOutline } from 'react-icons/io5';

const EditListing = () => {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  const { data, isLoading } = useFetchListingByIdQuery(id, { skip: !id });
  const [updateListing] = useUpdateListingMutation();
  const [rewriteContent] = useRewriteContentMutation();
  const [detectAiContent] = useDetectAiContentMutation();
  const { data: categoriesData, isLoading: categoriesLoading } = useGetNormalCategoriesQuery('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCategoryName, setSelectedCategoryName] = useState('');
  const [pdfImage, setPdfImage] = useState<File | null>(null);
  const [initialImage, setInitialImage] = useState<string | null>(null);
  const [Rewrite, setRewrite] = useState(true);
  const [isRewriting, setIsRewriting] = useState(false);
  const [loading, setLoading] = useState(false);
  const navButtons = [
    { icon: <IoListOutline className="text-black text-xl" />, label: 'All', route: '/all-listings' },
    { icon: <IoPersonOutline className="text-black text-xl" />, label: 'User Saved', route: '/user/my-listings' },
    { icon: <IoHeartOutline className="text-black text-xl" />, label: 'Favorites', route: '/user/saved-listings' },
    { icon: <IoAddOutline className="text-black text-xl" />, label: 'Create', route: '/user/create-listing' },
  ];
  // Set form fields when listing data loads
  useEffect(() => {
    if (data && data.data) {
      setTitle(data.data.title || '');
      setDescription(data.data.description || '');
      setSelectedCategory(data.data.category || '');
      setInitialImage(data.data.featuredImage || null);
    }
  }, [data]);

  // Set category name when categories and selectedCategory are available
  useEffect(() => {
    if (categoriesData && categoriesData.data && selectedCategory) {
      const found = categoriesData.data.find((cat: any) => cat.id.toString() === selectedCategory.toString());
      setSelectedCategoryName(found ? found.name : '');
    }
  }, [categoriesData, selectedCategory]);

  const handlePdfImageChange = useCallback((file: File | null) => {
    setPdfImage(file);
  }, []);

  const handleRewrite = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error('Title and description are required for rewriting');
      return;
    }
    setIsRewriting(true);
    try {
      const response = await rewriteContent({ title, description }).unwrap();
      if (response?.data?.correctedTitle || response?.data?.correctedDescription) {
        if (response?.data?.correctedTitle) setTitle(response?.data?.correctedTitle);
        if (response?.data?.correctedDescription) setDescription(response?.data?.correctedDescription);
        toast.success('Content has been rewritten');
      }
    } catch (error: any) {
      toast.error('Failed to rewrite content. Please try again.');
    } finally {
      setIsRewriting(false);
    }
  };

  const checkContentViolation = async (title: string, description: string) => {
    try {
      const level = process.env.NEXT_PUBLIC_SECURITY_LEVEL || '2';
      const response = await detectAiContent({ title, description, securityLevel: level }).unwrap();
      setRewrite(response.data.isValid);
      if (!response.data.isValid) {
        toast.error(response.data.reason);
        return false;
      }
      return true;
    } catch (error) {
      toast.error('Failed to check content. Please try again.');
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (!title.trim()) {
      toast.error('Item name is required.');
      setLoading(false);
      return;
    }
    if (title.length <= 15) {
      toast.error('Item name must be more than 15 characters.');
      setLoading(false);
      return;
    }
    if (title.length > 120) {
      toast.error('Item name must be less than 120 characters.');
      setLoading(false);
      return;
    }
    if (!selectedCategory) {
      toast.error('Category is required.');
      setLoading(false);
      return;
    }
    if (!description.trim()) {
      toast.error('Description is required.');
      setLoading(false);
      return;
    }
    if (description.length <= 20) {
      toast.error('Description must be more than 20 characters.');
      setLoading(false);
      return;
    }
    if (description.length > 500) {
      toast.error('Description must be less than 500 characters.');
      setLoading(false);
      return;
    }
    // Image is optional for update
    try {
      const isValid = await checkContentViolation(title, description);
      if (!isValid) {
        setLoading(false);
        return;
      }
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', selectedCategory);
      if (pdfImage) {
        formData.append('featuredImage', pdfImage);
      }
      await updateListing({ id, formData }).unwrap();
      toast.success('List updated successfully.');
      router.push('/user/my-listings');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update listing.');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || categoriesLoading) return <div className="p-4 text-center"><PageLoader/></div>;


  return (
    <div className="p-4 mb-5">
      <div className="container-fluid mx-1">
        
      <ListingHeader heading="Edit Listing" buttons={navButtons} />
        


        <div className="flex flex-col items-center justify-center w-full mt-6">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-6 w-full max-w-6xl">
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
            <label className="font-bold text-xl">Pick your Category</label>
            <div className="flex flex-col gap-1 relative">
              {/* Dropdown for categories */}
         
              <select
                className="w-full border text-black border-gray-300 p-2 mt-1"
                value={selectedCategory}
                onChange={e => {
                  setSelectedCategory(e.target.value);
                  const found = categoriesData?.data?.find((cat: any) => cat.id.toString() === e.target.value);
                  setSelectedCategoryName(found ? found.name : '');
                }}
              >
                <option value="">Select Category</option>
                {categoriesData?.data?.map((cat: any) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <label className="font-bold text-xl">Description and Details</label>
            <div className="flex flex-col gap-1">
              <TextArea
                className="w-full p-2 text-[15px]"
                placeholder="Enter Item Description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                isShowAIButton={true}
                isRewrite={Rewrite}
                onRewrite={handleRewrite}
                isRewriting={isRewriting}
                label={undefined}
                note="Note:"
                noteText="Include detailed requirements and preferences."
              />
            </div>
            <div>
              <label className="font-bold text-xl">Upload Photo</label>
              <div className="text-white text-base">
                Please upload a picture of what you need<br />You can capture an image online.
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <UploadImageForm onPdfImageChange={handlePdfImageChange} resetTrigger={!pdfImage} initialImage={initialImage || undefined} />
            </div>
            <div></div>
            <div className="flex flex-row gap-4">
              <Button
                text={'Submit'}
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

export default EditListing; 