"use client";
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useSignupMutation } from "@/app/store/services/api";
import Input from "@/app/components/Input";
// import InputMask from 'react-input-mask';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Button from "@/app/components/Button";
import { SerializedError } from "@reduxjs/toolkit";
import Modal from "@/app/components/Modal";
import { useResendVerificationEmailMutation } from "@/app/store/services/api";

export default function SignUp() {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isRetypePasswordVisible, setIsRetypePasswordVisible] = useState(false);
  const [signup, { isLoading }] = useSignupMutation();
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [resendVerificationEmail, { isLoading: resendLoading }] = useResendVerificationEmailMutation();

  useEffect(() => {
    // On mount, check if email is in localStorage
    const storedEmail = localStorage.getItem("signup_email");
    if (storedEmail) {
      setUserEmail(storedEmail);
    }
    // On unmount, remove email from localStorage
    return () => {
      localStorage.removeItem("signup_email");
    };
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
  } = useForm({
    defaultValues: {
      fullname: "",
      username: "",
      zipCode: "",
      email: "",
      phone: "",
      password: "",
      retypepassword: "",
    },
  });

const onSubmit = async (data: any) => {
  if (data.password !== data.retypepassword) {
    toast.error("Passwords do not match.");
    return;
  }
  try {
    const response = await signup(data).unwrap();
    toast.success(response.message || "Registration successful!");
    setShowConfirmationModal(true);
    setUserEmail(data.email); // Store email for resend
    localStorage.setItem("signup_email", data.email); // Persist email
    reset();
  } catch (err: any) {
    toast.error(err?.data?.message || err.message || "Signup failed.");
  }

  };

  const handleResendVerification = async () => {
    const emailToResend = userEmail || localStorage.getItem("signup_email");
    if (!emailToResend) return;
    try {
      const response = await resendVerificationEmail(emailToResend).unwrap();
      toast.success(response.message || "Verification email resent!");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to resend verification email.");
    }
  };

  return (
    <>
      {/* Signup Form */}
      <div className="my-4 mx-2 border-2 border-bright-green flex items-center justify-center bg-black">
        <div className="w-full max-w-xl rounded-lg p-8">
          <h2 className="text-4xl font-bold text-center text-white mb-2 tracking-wide">- SIGN UP -</h2>
          <div className="text-center text-lg font-bold mb-6 text-white">
            Already Have an Account?{" "}
            <Link href="/login" className="text-bright-green">Log In</Link>
          </div>
          <form
            className="flex flex-col gap-4"
            autoComplete="off"
            onSubmit={handleSubmit(onSubmit)}
          >
            <Input
              {...register("fullname", { required: "Full name is required" })}
              placeholder="Enter Full Name"
              autoComplete="off"
              error={errors.fullname?.message}
            />
            <Input
              {...register("username", { required: "Username is required" })}
              placeholder="Create Username"
              autoComplete="off"
              error={errors.username?.message}
            />
            {/*
          // To use masked zip code, uncomment below and comment the Input above
          <Controller
            name="zipCode"
            control={control}
            rules={{ required: "Zip code is required" }}
            render={({ field }) => (
              <InputMask
                mask="99999"
                value={field.value}
                onChange={field.onChange}
                maskChar={null}
              >
                {(inputProps: any) => (
                  <Input
                    {...inputProps}
                    placeholder="Enter Your Address Zip Code"
                    autoComplete="off"
                    error={errors.zipCode?.message}
                  />
                )}
              </InputMask>
            )}
          />
          */}
            <Input
              {...register("zipCode", { required: "Zip code is required" })}
              placeholder="Enter Your Address Zip Code"
              autoComplete="off"
              error={errors.zipCode?.message}
            />
            <p className="text-center text-sm text-white">
              Sellers will use this Zip Code in offers sent to you.
            </p>
            <Input
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^@]+@[^@]+\.[^@]+$/,
                  message: "Invalid email address",
                },
              })}
              type="email"
              placeholder="Enter Email Address"
              autoComplete="off"
              error={errors.email?.message}
            />
            {/*
          // To use masked phone, uncomment below and comment the Input above
          <Controller
            name="phone"
            control={control}
            rules={{ required: "Phone number is required" }}
            render={({ field }) => (
              <InputMask
                mask="+1 (999) 999-9999"
                value={field.value}
                onChange={field.onChange}
                maskChar={null}
              >
                {(inputProps: any) => (
                  <Input
                    {...inputProps}
                    placeholder="Enter Your Phone Number"
                    autoComplete="off"
                    error={errors.phone?.message}
                  />
                )}
              </InputMask>
            )}
          />
          */}
            <Input
              {...register("phone", { required: "Phone number is required" })}
              placeholder="Enter Your Phone Number"
              autoComplete="off"
              error={errors.phone?.message}
            />
            <div className="relative">
              <Input
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 8, message: "Min 8 characters" },
                })}
                placeholder="Create Password"
                type="password"
                autoComplete="new-password"
                error={errors.password?.message}
              />
            </div>
            <div className="relative">
              <Input
                {...register("retypepassword", {
                  required: "Please confirm your password",
                  validate: (value) =>
                    value === watch("password") || "Passwords do not match",
                })}
                placeholder="Confirm Password"
                type="password"
                autoComplete="new-password"
                error={errors.retypepassword?.message}
              />
            </div>

              <div className="flex justify-center mt-2">
               <Button
                type="submit"
                variant="success"
                text="Submit"
                loading={isLoading}
              />
            </div>

          </form>
          {/* Resend Verification Button below the form, after successful signup */}
          {(showConfirmationModal || userEmail || localStorage.getItem("signup_email")) && (
            <div className="flex flex-col gap-2 justify-center text-center mt-5 ">
              <p className="text-white">Didn't get confirmation email?</p>
             <div className="flex justify-center">
               <Button
                type="button"
                variant="success"
                text="Resend Verification Email"
                loading={resendLoading}
                onClick={handleResendVerification}
              />
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmationModal}
        onClose={() => setShowConfirmationModal(false)}
        title="Registration Complete"
        size="md"
      >
        <div className="flex flex-col items-center justify-center">
          <img src="/images/logo.png" alt="Logo" width={180} height={80} className="mb-4"
          />
          <h2 className="text-xl font-semibold my-1 text-center text-white uppercase">
            Your Registration is Complete!
          </h2>
          <h5 className="text-md my-1 text-center">
            Please check your email to Confirm your FREE Membership
          </h5>
          <p className="text-xs md:text-sm mt-5 text-center">
            If message is not received, please check your SPAM folder.
          </p>
        </div>
      </Modal>
    </>
  );
}


// "use client";
// import React, { useState } from "react";
// import { IoEye, IoEyeOff } from "react-icons/io5";
// import Link from "next/link";
// import { useSignupMutation } from "@/app/store/services/api";
// import Input from "@/app/components/Input";
// import InputMask from 'react-input-mask';
// import { toast } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';
// import Button from "@/app/components/Button";

// const initialForm = {
//   fullname: "",
//   username: "",
//   zipCode: "",
//   email: "",
//   phone: "",
//   password: "",
//   retypepassword: "",
// };

// export default function SignUp() {
//   const [formData, setFormData] = useState(initialForm);
//   const [isPasswordVisible, setIsPasswordVisible] = useState(false);
//   const [isRetypePasswordVisible, setIsRetypePasswordVisible] = useState(false);
//   const [signup, { isLoading }] = useSignupMutation();

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setFormData((prev) => ({
//       ...prev,
//       [e.target.name]: e.target.value,
//     }));
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     // Add your validation here
//     if (!formData.fullname || !formData.username || !formData.zipCode || !formData.email || !formData.phone || !formData.password || !formData.retypepassword) {
//       toast.error("Please fill all fields.");
//       return;
//     }
//     if (formData.password !== formData.retypepassword) {
//       toast.error("Passwords do not match.");
//       return;
//     }
//     try {
//       await signup(formData).unwrap();
//       toast.success("Registration successful!");
//       setFormData(initialForm);
//     } catch (err: any) {
//       // toast.error(err?.data?.message || "Signup failed.");
//     }
//   };

//   return (
//     <div className="flex my-4 mx-2 border-2 border-green-500 items-center justify-center bg-black p-4">
//       <div className="w-full max-w-2xl  p-8 rounded-lg">
//         <h2 className="text-4xl font-bold text-center text-white mb-2 tracking-wide">- SIGN UP -</h2>
//         <div className="text-center text-lg font-bold mb-6 text-white">
//           Already Have an Account?{" "}
//           <Link href="/login" className="text-green-500">Log In</Link>
//         </div>
//         <form
//           className="flex flex-col gap-4"
//           autoComplete="off"
//           onSubmit={handleSubmit}
//         >
//           <Input
//             name="fullname"
//             value={formData.fullname}
//             onChange={handleChange}
//             placeholder="Enter Full Name"
//             autoComplete="off"
//           />
//           <Input
//             name="username"
//             value={formData.username}
//             onChange={handleChange}
//             placeholder="Create Username"
//             autoComplete="off"
//           />
//             <Input
//             name="zipCode"
//             value={formData.zipCode}
//             onChange={handleChange}
//             placeholder="Enter zipCode"
//             autoComplete="off"
//           />
//           {/* <InputMask
//             mask="99999"
//             value={formData.zipCode}
//             onChange={handleChange}
//             maskChar={null}
//           >
//             {(inputProps: any) => (
//               <Input
//                 {...inputProps}
//                 name="zipCode"
//                 placeholder="Enter Your Address Zip Code"
//                 autoComplete="off"
//               />
//             )}
//           </InputMask> */}
//           <p className="text-center text-xs text-white mb-2">
//             Sellers will use this Zip Code in offers sent to you.
//           </p>
//           <Input
//             name="email"
//             value={formData.email}
//             onChange={handleChange}
//             type="email"
//             placeholder="Enter Email Address"
//             autoComplete="off"
//           />
//           {/* <InputMask
//             mask="+1 (999) 999-9999"
//             value={formData.phone}
//             onChange={handleChange}
//             maskChar={null}
//           >
//             {(inputProps: any) => (
//               <Input
//                 {...inputProps}
//                 name="phone"
//                 placeholder="Enter You Phone Number"
//                 autoComplete="off"
//               />
//             )}
//           </InputMask> */}
//             <Input
//             name="phone"
//             value={formData.phone}
//             onChange={handleChange}
//             type="phone"
//             placeholder="Enter Phone Number"
//             autoComplete="off"
//           />
//           <Input
//               label={undefined}
//               type="password"
//               placeholder="Create Password"
//               autoComplete="new-password"
//               {...register('password', { required: 'Password is required' })}
//               error={errors.password?.message}
//             />
          
//              <Input
//               label={undefined}
//               type="retypepassword"
//               placeholder="Create Password"
//               autoComplete="new-retypepassword"
//               {...register('retypepassword', { required: 'Password is required' })}
//               error={errors.retypepassword?.message}
//             />


//     <div className="flex justify-center mt-2">
//             <Button
//               type="submit"
//               variant="success"
//               text="Submit"
//               loading={isLoading}
//             />
//           </div>

//         </form>
//       </div>
//     </div>
//   );
// }