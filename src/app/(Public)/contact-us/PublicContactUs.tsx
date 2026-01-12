"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";

interface FormData {
  fullname: string;
  email: string;
  message: string;
}

interface FormErrors {
  fullname?: string;
  email?: string;
  message?: string;
}

const PublicContactUs = () => {
  const [formData, setFormData] = useState<FormData>({
    fullname: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState<boolean>(false);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const validate = (): FormErrors => {
    const newErrors: FormErrors = {};
    if (!formData.fullname.trim()) {
      newErrors.fullname = "Full Name is required.";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }
    if (!formData.message.trim()) {
      newErrors.message = "Message is required.";
    }
    return newErrors;
  };

  const handleSubmit = async (e: any) => {
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      setLoading(true);
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API}/api/contact`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (!response.ok) throw new Error("Failed to send the message.");
        toast.success("Message sent successfully!");
        setFormData({ fullname: "", email: "", message: "" });
      } catch (error: any) {
        toast.error(error?.message || "Failed to send the message.");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="p-2 sm:p-4">
      <div className="bg-black border-2 border-bright-green p-2 sm:p-4 md:p-8">
        <div className="text-center text-2xl sm:text-3xl md:text-4xl font-bold tracking-wider mb-4 uppercase text-white">
          - Contact Us -
        </div>
        <div className="flex flex-col md:flex-row gap-8 md:gap-10 items-stretch">
          {/* Left: Form */}
          <form className="flex-1 flex flex-col justify-center">
            <div className="flex flex-col gap-6 w-full">
              {/* Full Name */}
              <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 w-full">
                <label className="md:w-40 w-full text-white font-bold text-base sm:text-lg md:text-right md:mb-0 mb-1">Full Name</label>
                <input
                  name="fullname"
                  placeholder="Enter Your Full Name"
                  value={formData.fullname}
                  onChange={handleChange}
                  className="flex-1 border p-2 text-black bg-gray-100 w-full rounded-md"
                />
              </div>
              {errors.fullname && <p className="text-red-500 text-sm md:ml-40 ml-0">{errors.fullname}</p>}
              {/* Email */}
              <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 w-full">
                <label className="md:w-40 w-full text-white font-bold text-base sm:text-lg md:text-right md:mb-0 mb-1">Email</label>
                <input
                  name="email"
                  type="email"
                  placeholder="Enter Your Email Address"
                  value={formData.email}
                  onChange={handleChange}
                  className="flex-1 border p-2 text-black bg-gray-100 w-full rounded-md"
                />
              </div>
              {errors.email && <p className="text-red-500 text-sm md:ml-40 ml-0">{errors.email}</p>}
              {/* Message */}
              <div className="flex flex-col md:flex-row items-start gap-2 md:gap-4 w-full">
                <label className="md:w-40 w-full text-white font-bold text-base sm:text-lg md:text-right md:mb-0 mb-1 mt-2 md:mt-0">MESSAGE</label>
                <textarea
                  name="message"
                  placeholder="Enter message"
                  value={formData.message}
                  onChange={handleChange}
                  className="flex-1 border p-2 text-black bg-gray-100 w-full min-h-[120px] rounded-md"
                />
              </div>
              {errors.message && <p className="text-red-500 text-sm md:ml-40 ml-0">{errors.message}</p>}
            </div>
            <div className="flex justify-end w-full pt-5 pb-2">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="bg-bright-green text-black rounded-lg px-8 py-2 font-bold text-base sm:text-lg mt-2 hover:bg-green-400 transition w-full md:w-auto"
              >
                {loading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </form>
          {/* Right: Contact Info */}
          <div className="flex-1 flex flex-col justify-center text-white text-base sm:text-lg mt-8 md:mt-0">
            <div className="mb-4">
              <span className="bg-bright-green text-black font-bold px-2 py-1 rounded">Email:</span>
              <div>
                <a href="mailto:Contact@IWantItYouGotIt.com" className="ml-2 underline break-all">
                  Contact@IWantItYouGotIt.com
                </a>
              </div>
            </div>
            <div className="mb-4">
              <span className="bg-bright-green text-black font-bold px-2 py-1 rounded">Mailing Address:</span>
              <div className="ml-2">
                <b>I Want It, LLC.</b>
                <br />
                9101 W. Sahara Ave Suite 105, #1074 Las Vegas, NV 89117
              </div>
            </div>
            <div>
              <span className="bg-bright-green text-black font-bold px-2 py-1 rounded">Phone:</span>
              <div className="ml-2">
                <a href="tel:(725) 205-3398" className="underline">(725) 205-3398</a>
                <br />
                9AM – 5PM PST / Monday – Friday
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicContactUs;