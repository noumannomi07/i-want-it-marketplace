"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PageLoader from "@/app/components/PageLoader";
import Button from "@/app/components/Button";
import Image from "next/image";
import { useVerifyUserMutation } from "@/app/store/services/api";

const AccountConfirmation = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [verifyUser, { isLoading }] = useVerifyUserMutation();
  const [shortMsg, setShortMsg] = useState("");
  const [longMsg, setLongMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (token) {
      handleVerification(token);
    } else {
      setError("No token provided.");
    }
    // eslint-disable-next-line
  }, [token]);

  const handleVerification = async (token: string) => {
    try {
      const data = await verifyUser(token).unwrap();
      if (data.code === 200) {
        setShortMsg(data.short_message);
        setLongMsg(data.long_message);
      } else {
        setError(data.message || "Verification failed.");
      }
    } catch (err: any) {
      setError(err?.data?.message || "Failed to verify account. Please try again.");
    }
  };

  const handlePushToLogin = () => {
    router.push("/login");
  };
  if (isLoading) {
    return <PageLoader />;
  }

  return (
    <div className="p-4 flex flex-col gap-4 md:gap-8">
      <div className="bg-black border-2 border-bright-green p-4 md:p-8">
        <div className="text-center text-[30px] font-bold  tracking-wider">
         
          <div>
            <div className="flex items-center justify-center">
              <Image
                src="/images/logo.png"
                alt="logo"
                width={200}
                height={200}
                className="object-contain w-[200px]"
                  priority
              />
            </div>
            <br/>
            {error && <div className="text-red-500 my-2">{error}</div>}
            <div>{shortMsg}</div>
            <p className="text-[20px] font-normal">{longMsg}</p>
            {shortMsg && (
              <div className="flex items-center justify-center mt-3">
                <Button
                  text="Click Here to Sign In"
                  onClick={handlePushToLogin}
                  variant="success"
                  type="button"
                />
              </div>
            )}
            <br/>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountConfirmation;