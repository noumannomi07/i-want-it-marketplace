"use client";
import React, { useState } from "react";
import Input from '@/app/components/Input';
import Button from '@/app/components/Button';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useUpdatePasswordMutation } from '@/app/store/services/api';

interface FormValues {
  oldPassword: string;
  newPassword: string;
}

const UpdatePassword = () => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    defaultValues: {
      oldPassword: '',
      newPassword: '',
    },
  });
  const [updatePassword, { isLoading }] = useUpdatePasswordMutation();

  const onSubmit = async (values: FormValues) => {
   
    try {
      await updatePassword({ oldPassword: values.oldPassword, newPassword: values.newPassword }).unwrap();
      toast.success('Password updated successfully!');
      reset();
    } catch (err: any) {
      const errorMsg = err?.data?.message || 'An error occurred. Please try again.';
      toast.error(errorMsg);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col items-center w-full">
      <div className="w-full md:max-w-[70%] lg:max-w-[65%] xl:max-w-[43%]">
        <div className="flex flex-col gap-y-4 gap-x-6">
          <div className='lg:flex w-full lg:justify-between items-center'>
            <label className="font-bold text-lg text-white text-right md:text-left md:pr-6" htmlFor="oldPassword">Old Password</label>
            <Input
              id="oldPassword"
              label=""
              placeholder="Enter Old Password"
              type="password"
              {...register('oldPassword', { required: 'Old password is required' })}
              error={errors.oldPassword?.message}
              inputClassName="bg-white w-full"
              containerClassName='lg:min-w-[30rem]'
            />
          </div>
          <div className='lg:flex w-full lg:justify-between items-center'>
            <label className="font-bold text-lg text-white text-right md:text-left md:pr-6" htmlFor="newPassword">New Password</label>
            <Input
              id="newPassword"
              label=""
              placeholder="Enter New Password"
              type="password"
              {...register('newPassword', { required: 'New password is required' })}
              error={errors.newPassword?.message}
              inputClassName="bg-white w-full"
              containerClassName='lg:min-w-[30rem]'
            />
          </div>
        </div>
        <div className="flex justify-end mt-8">
          <Button
            type="submit"
            text="Submit"
            variant="success"
            loading={isLoading}
            className="!px-6 !py-2"
          />
        </div>
      </div>
    </form>
  );
};

export default UpdatePassword;