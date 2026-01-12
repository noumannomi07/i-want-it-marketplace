"use client";
import Button from "@/app/components/Button";
import Input from "@/app/components/Input";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useResetPasswordMutation } from "@/app/store/services/api";
import { toast } from "react-toastify";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    if (!passwordRegex.test(password)) {
      toast.error(
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character."
      );
      return;
    }
    try {
      await resetPassword({ password, token }).unwrap();
      toast.success("Password has been reset successfully");
      router.push("/login"); // Adjust if your sign-in route is different
    } catch (error: any) {
      toast.error(
        error?.data?.message || error?.message || "Failed to Reset Password. Please try again."
      );
    }
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  return (
    <div className="p-4 flex flex-col gap-4 md:gap-8">
      <div className="bg-black border-2 border-bright-green p-4 md:p-8">
        <form
          onSubmit={handleSubmit}
          className="flex justify-center flex-col items-center"
        >
          <div className="text-center text-[30px] font-bold  tracking-wider mb-4 uppercase">
            - Reset Password -
          </div>
          <div className="flex items-center justify-center w-full">
            <Input
              required
              label="PASSWORD"
              placeholder="Enter Your New Password"
              type="password"
              value={password}
              onChange={(e: any) => setPassword(e.target.value)}
              className="w-full lg:w-[30rem]"
            />
          </div>
          <div className="flex justify-center my-4">
            <Button
              text="Submit"
              variant="success"
              loading={isLoading}
              type="submit"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword; 