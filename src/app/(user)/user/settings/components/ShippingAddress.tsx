"use client";
import React, { useEffect } from "react";
import Input from '@/app/components/Input';
import { useForm, Controller } from 'react-hook-form';
import { useUpdateShippingAddressMutation } from '@/app/store/services/api';
import { toast } from 'react-toastify';
import Button from '@/app/components/Button';
import InputMask from 'react-input-mask';

interface FormValues {
  streetAddress: string;
  city: string;
  zipCode: string;
  state: string;
  phone: string;
  country?: string;
}

const states = {
  Alabama: "AL",
  Alaska: "AK",
  Arizona: "AZ",
  Arkansas: "AR",
  California: "CA",
  Colorado: "CO",
  Connecticut: "CT",
  Delaware: "DE",
  Florida: "FL",
  Georgia: "GA",
  Hawaii: "HI",
  Idaho: "ID",
  Illinois: "IL",
  Indiana: "IN",
  Iowa: "IA",
  Kansas: "KS",
  Kentucky: "KY",
  Louisiana: "LA",
  Maine: "ME",
  Maryland: "MD",
  Massachusetts: "MA",
  Michigan: "MI",
  Minnesota: "MN",
  Mississippi: "MS",
  Missouri: "MO",
  Montana: "MT",
  Nebraska: "NE",
  Nevada: "NV",
  "New Hampshire": "NH",
  "New Jersey": "NJ",
  "New Mexico": "NM",
  "New York": "NY",
  "North Carolina": "NC",
  "North Dakota": "ND",
  Ohio: "OH",
  Oklahoma: "OK",
  Oregon: "OR",
  Pennsylvania: "PA",
  "Rhode Island": "RI",
  "South Carolina": "SC",
  "South Dakota": "SD",
  Tennessee: "TN",
  Texas: "TX",
  Utah: "UT",
  Vermont: "VT",
  Virginia: "VA",
  Washington: "WA",
  "West Virginia": "WV",
  Wisconsin: "WI",
  Wyoming: "WY",
};

const codeToStateName = (code: string) => {
  const entry = Object.entries(states).find(([_, val]) => val === code);
  return entry ? entry[0] : "";
};

const ShippingAddress = ({ userDetail }: any) => {
  const [updateShippingAddress, { isLoading }] = useUpdateShippingAddressMutation();

  const { register, handleSubmit, setValue, control, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      streetAddress: '',
      city: '',
      zipCode: '',
      state: '',
      phone: '',
      country: 'US',
    },
  });

  useEffect(() => {
    if (userDetail) {
      setValue('streetAddress', userDetail.streetAddress || '');
      setValue('city', userDetail.city || '');
      setValue('zipCode', userDetail.zipCode || '');
      setValue('state', codeToStateName(userDetail.state || ''));
      setValue('phone', userDetail.phone || '');
      setValue('country', userDetail.country || 'US');
    }
  }, [userDetail, setValue]);

  const onSubmit = async (values: FormValues) => {
    try {
      await updateShippingAddress(values).unwrap();
      toast.success('Shipping address updated successfully!');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update shipping address');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col items-center w-full">
      <div className="w-full md:max-w-[70%] lg:max-w-[65%] xl:max-w-[43%]">
        <div className="flex flex-col gap-y-4 gap-x-6">
          <div className='lg:flex w-full lg:justify-between items-center'>
            <label className="font-bold text-lg text-white text-right md:text-left md:pr-6" htmlFor="streetAddress">Street Address</label>
            <Input
              id="streetAddress"
              label=""
              placeholder="Enter Your Street Address"
              {...register('streetAddress', { required: 'Street address is required' })}
              error={errors.streetAddress?.message}
              inputClassName="bg-white w-full"
              containerClassName='lg:min-w-[30rem]'
            />
          </div>
          <div className='lg:flex w-full lg:justify-between items-center'>
            <label className="font-bold text-lg text-white text-right md:text-left md:pr-6" htmlFor="city">City</label>
            <Input
              id="city"
              label=""
              placeholder="Enter Your City"
              {...register('city', { required: 'City is required' })}
              error={errors.city?.message}
              inputClassName="bg-white w-full"
              containerClassName='lg:min-w-[30rem]'
            />
          </div>
          <div className='lg:flex w-full lg:justify-between items-center'>
            <label className="font-bold text-lg text-white text-right md:text-left md:pr-6" htmlFor="state">State</label>
            <select
              {...register('state', { required: 'State is required' })}
              id="state"
              className="border border-gray-300 w-full lg:w-[30rem] p-2  focus:outline-none focus:ring-2 focus:ring-blue-500 text-black lg:min-w-[30rem]"
            >
              <option value="" disabled>Select a state</option>
              {Object.entries(states).map(([stateName]) => (
                <option key={stateName} value={stateName}>{stateName}</option>
              ))}
            </select>
            {errors.state && <div className="text-red-500 text-sm mt-1">{errors.state.message}</div>}
          </div>
          <div className='lg:flex w-full lg:justify-between items-center'>
            <label className="font-bold text-lg text-white text-right md:text-left md:pr-6" htmlFor="zipCode">Zip Code</label>
            <Input
              id="zipCode"
              label=""
              placeholder="Enter Zip Code"
              {...register('zipCode', { required: 'Zip code is required' })}
              error={errors.zipCode?.message}
              inputClassName="bg-white w-full"
              containerClassName='lg:min-w-[30rem]'
            />
          </div>
          <div className='lg:flex w-full lg:justify-between items-center'>
            <label className="font-bold text-lg text-white text-right md:text-left md:pr-6" htmlFor="phone">Phone Number</label>


            <Input
              id="phone"
              label=""
              placeholder="Enter Phone Number"
              {...register('phone', { required: 'Phone Number is required' })}
              error={errors.phone?.message}
              inputClassName="bg-white w-full"
              containerClassName='lg:min-w-[30rem]'
            />


            {/* <Controller
              name="phone"
              control={control}
              rules={{ required: 'Phone number is required' }}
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
                      id="phone"
                      label=""
                      placeholder="+1 (123) 456-7890"
                      error={errors.phone?.message}
                      inputClassName="bg-white w-full"
                      containerClassName='lg:min-w-[30rem]'
                    />
                  )}
                </InputMask>
              )}
            /> */}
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

export default ShippingAddress;