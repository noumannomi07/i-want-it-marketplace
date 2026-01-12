"use client";
import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Button from "@/app/components/Button";
import Input from "@/app/components/Input";
import Dropdown from "@/app/components/Dropdown";
import { FaSearch } from "react-icons/fa";

interface SearchProps {
  categories: any;
}

const Search: React.FC<SearchProps> = ({ categories }) => {
  const [keyword, setKeyword] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedCategoryName, setSelectedCategoryName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Filter categories based on search input
  const filteredCategories = categories?.data?.filter(
    (item: any) =>
      item.status === true &&
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUserListing = () => {
    router.push("/admin/all-listings");
  };

  const handleSearch = () => {
    if (selectedCategoryId && keyword) {
      // Both category and keyword are selected → Perform full search
      const searchParams = new URLSearchParams();
      searchParams.set("category", selectedCategoryId.toString());
      searchParams.set("listingTitle", keyword);
      router.push(`/listings/search?${searchParams.toString()}`);
    } else if (selectedCategoryId && !keyword) {
      // Only category selected → Category-based search
      router.push(`/listings/search?category=${selectedCategoryId}`);
    } else if (!selectedCategoryId && keyword) {
      // Only keyword provided → Keyword-only search
      const searchParams = new URLSearchParams();
      searchParams.set("listingTitle", keyword);
      router.push(`/listings/search?${searchParams.toString()}`);
    } else {
      setError("Please select a category or enter a keyword.");
    }
  };

  return (
    <div className="flex flex-wrap w-full justify-center gap-2 mt-4">
      <div className="flex justify-center gap-2 w-full">
        <div className="flex flex-col lg:flex-row lg:items-center lg:gap-9 w-full">
          <div className="relative w-full" ref={dropdownRef}>
            {/* Dropdown Trigger */}
            <div
              className="flex items-center bg-white rounded-lg text-black h-[45px] w-full min-w-[10rem] cursor-pointer px-2 border border-gray-300"
              onClick={() => setIsOpen(!isOpen)}
            >
              <div className="text-black text-[14px] font-semibold truncate">
                {selectedCategoryName ? selectedCategoryName : "Select Item Category"}
              </div>
            </div>
            {/* Dropdown Menu */}
            {isOpen && (
              <div className="absolute w-full bg-white shadow-md border border-gray-300 mt-2 rounded-md z-10">
                {/* Search Input */}
                <div className="p-2">
                  <input
                    type="text"
                    placeholder="Search category..."
                    className="w-full text-xs border text-black border-gray-300 p-2 rounded"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                {/* Categories List */}
                <ul className="max-h-48 overflow-y-auto">
                  {filteredCategories.length > 0 ? (
                    filteredCategories.map((item: any) => (
                      <li
                        key={item.id}
                        className="p-2 text-xs font-semibold cursor-pointer text-black hover:bg-bright-green"
                        onClick={() => {
                          setSelectedCategoryId(item.id.toString());
                          setSelectedCategoryName(item.name);
                          setIsOpen(false);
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
        </div>
        <Input
          type="text"
          placeholder="Enter Keyword here..."
          className="w-full md:w-[180px] text-sm border rounded-lg h-[44px] font-semibold text-black placeholder:text-black"
          value={keyword}
          onChange={(e: any) => setKeyword(e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <Button
          variant="success"
          text="Search"
          onClick={handleSearch}
          icon={<FaSearch />}
        />
      </div>
      {error && <div className="text-red-500 w-full text-center mt-2">{error}</div>}
    </div>
  );
};

export default Search; 