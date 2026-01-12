'use client'
import React, { useState, useEffect } from 'react';
import { useGetCategoriesQuery, useCreateCategoryMutation } from '@/app/store/services/api';
import Input from '@/app/components/Input';
import Button from '@/app/components/Button';
import Pagination from '@/app/components/Pagination';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Modal from '@/app/components/Modal';
import PageLoader from '@/app/components/PageLoader';

interface Category {
  id: number | null;
  name: string;
  status: boolean;
  isPopular: boolean;
}

const ManageCategories: React.FC = () => {
   const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [categoryData, setCategoryData] = useState<Category>({
    id: null,
    name: '',
    status: false,
    isPopular: false,
  });

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(handler);
  }, [search]);

  // RTK Query hooks
  const {
    data,
    isLoading,
    refetch,
  } = useGetCategoriesQuery(''); // No params, fetch all
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();

  // Filter and paginate on frontend
  const allCategories = data?.data || [];
  const filteredCategories = allCategories.filter((cat: Category) =>
    cat.name.toLowerCase().includes(debouncedSearch.toLowerCase())
  );
  const totalPages = Math.ceil(filteredCategories.length / perPage);
  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  // Reset to first page if search changes and current page is out of range
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [totalPages, currentPage]);

  // Handlers
  const handleEditCategory = (category: Category) => {
    setIsEdit(true);
    setCategoryData(category);
    setShowEditPopup(true);
  };

  const handleAddCategory = () => {
    setIsEdit(false);
    setCategoryData({
      id: null,
      name: '',
      status: false,
      isPopular: false,
    });
    setShowEditPopup(true);
  };

  const handleCategory = async () => {
    try {
      if (!categoryData.name.trim()) {
        toast.error('Category name is required');
        return;
      }
      const result = await createCategory(categoryData).unwrap();
      toast.success(result?.message || (isEdit ? 'Category updated successfully' : 'Category created successfully'));
      setShowEditPopup(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong');
    }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="p-4">
      <div className="text-2xl sm:text-3xl font-bold mb-4 flex gap-3 justify-between items-center">
        <div></div>
        <span>All Categories</span>
        <Button text="Add New Category" variant="success" onClick={handleAddCategory} className='py-1'/>
      </div>
      <hr className="border-bright-green border-2 w-full" />
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <div className="flex items-center justify-between flex-column flex-wrap md:flex-row space-y-4 md:space-y-0 pb-4 mt-3">
          <Input
            label={undefined}
            value={search}
            onChange={e => setSearch(e.target.value)}
            inputClassName="w-80 bg-[#000000] border border-white rounded text-white ml-1"
            placeholder="Search with category name"
          />
        </div>
        {/* <table className="w-full text-sm text-left rtl:text-right text-gray-500 border">
          <thead className="text-xs text-[#9ca3af] uppercase bg-[#374151]"> */}
               <table className="table border-2 border-[#343434] w-full">
            <thead className="text-[#03F719] font-bold bg-[#343434]">
            <tr>
              <th scope="col" className="text-start text-[16px] p-2">Category Name</th>
              <th scope="col" className="text-start text-[16px] p-2">Popular Category</th>
              <th scope="col" className="text-start text-[16px] p-2">Status</th>
              <th scope="col" className=" text-[16px] p-2 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!isLoading && paginatedCategories.length === 0 && (
              <tr><td colSpan={4} className="text-center py-4">No categories found.</td></tr>
            )}
            {!isLoading && paginatedCategories.map((category: Category) => (
              <tr key={category.id} className="border-b border-[#343434] dark:bg-gray-800 dark:border-gray-700 hover:bg-[#1f2937] dark:hover:bg-gray-600 text-white">
                <td className="flex items-center px-2 py-4 whitespace-nowrap text-white">{category.name}</td>
                <td className="px-2 py-2">
                  <div className="flex items-center">
                    <div className={`h-2.5 w-2.5 rounded-full ${category.isPopular ? 'bg-bright-green' : 'bg-red-800'} me-2`}></div>
                    {category.isPopular ? 'Popular Category' : 'Normal Category'}
                  </div>
                </td>
                <td className="px-2 py-2">
                  <div className="flex items-center">
                    <div className={`h-2.5 w-2.5 rounded-full ${category.status ? 'bg-bright-green' : 'bg-red-800'} me-2`}></div>
                    {category.status ? 'Activated' : 'Deactivated'}
                  </div>
                </td>
                <td className="px-2 py-2">
                  <div className="flex justify-center items-center gap-2">
                    <Button text="Edit Category" variant="success" onClick={() => handleEditCategory(category)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}

           perPage={10}
        onPerPageChange={newLimit => {
          setLimit(10);
          setPage(1);
        }}

      />
      <Modal
        isOpen={showEditPopup}
        onClose={() => setShowEditPopup(false)}
        title={isEdit ? 'Edit Category' : 'Add Category'}
        size="lg"
      >
        <Input
          label="Title"
          value={categoryData.name}
          onChange={e => setCategoryData({ ...categoryData, name: e.target.value })}
          inputClassName="mb-4"
        />
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="mt-4 flex items-center gap-5">
            <label className="inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={categoryData.status}
                onChange={() => setCategoryData({ ...categoryData, status: !categoryData.status })}
              />
              <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 dark:peer-focus:ring-green-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-green-600"></div>
              <span className="ms-3 text-sm font-medium text-bright-green-900 dark:text-gray-300">Status</span>
            </label>
            <label className="inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={categoryData.isPopular}
                onChange={() => setCategoryData({ ...categoryData, isPopular: !categoryData.isPopular })}
              />
              <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 dark:peer-focus:ring-green-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-green-600"></div>
              <span className="ms-3 text-sm font-medium text-bright-green-900 dark:text-gray-300">Is Popular</span>
            </label>
          </div>
        </div>
        <div className="flex w-full justify-end mt-4">
          <Button
            text={isEdit ? 'Update Category' : 'Add Category'}
            variant="success"
            loading={isCreating}
            onClick={handleCategory}
            disabled={isCreating}
          />
        </div>
      </Modal>
    </div>
  );
};

export default ManageCategories;


