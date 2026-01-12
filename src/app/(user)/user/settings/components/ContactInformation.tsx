import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Input from '@/app/components/Input';
import { useUpdateContactInformationMutation } from '@/app/store/services/api';
import { toast } from 'react-toastify';
import Button from '@/app/components/Button';

interface ContactInformationProps {
    userDetail: any;
}

interface FormValues {
    username: string;
    email: string;
    fullname: string;
    phone: string;
}

const ContactInformation: React.FC<ContactInformationProps> = ({ userDetail }) => {
    const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormValues>({
        defaultValues: {
            username: '',
            email: '',
            fullname: '',
            phone: ''
        },
    });

    const [updateContactInformation, { isLoading }] = useUpdateContactInformationMutation();

    useEffect(() => {
        if (userDetail) {
            setValue('username', userDetail.username || '');
            setValue('email', userDetail.email || '');
            setValue('fullname', userDetail.fullname || '');
            setValue('phone', userDetail.phone)
        }
    }, [userDetail, setValue]);

    const onSubmit = async (values: FormValues) => {
        try {
            await updateContactInformation(values).unwrap();
            toast.success('Contact information updated!');
        } catch (error: any) {
            toast.error(error?.data?.message || 'Failed to update contact information');
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col items-center w-full">
            <div className="w-full md:max-w-[70%] lg:max-w-[65%] xl:max-w-[43%]">
                <div className="flex flex-col gap-y-4 gap-x-6">
                    <div className='lg:flex w-full lg:justify-between items-center'>
                        <label className="font-bold text-lg text-white text-right md:text-left md:pr-6" htmlFor="fullname">Full Name</label>
                        <Input
                            id="fullname"
                            label=""
                            placeholder="Enter Full Name"
                            {...register('fullname', { required: 'Full name is required' })}
                            error={errors.fullname?.message}
                            inputClassName="bg-white w-full"
                            containerClassName='lg:min-w-[30rem]'
                        />
                    </div>
                    <div className='lg:flex w-full lg:justify-between items-center'>
                        <label className="font-bold text-lg text-white text-right md:text-left md:pr-6" htmlFor="username">Username</label>
                        <Input
                            id="username"
                            label=""
                            placeholder="Enter Username"
                            readOnly
                            {...register('username', { required: 'Username is required' })}
                            error={errors.username?.message}
                            inputClassName="bg-white w-full"
                            containerClassName='lg:min-w-[30rem]'
                        />
                    </div>
                    <div className='lg:flex w-full lg:justify-between items-center'>
                        <label className="font-bold text-lg text-white text-right md:text-left md:pr-6" htmlFor="email">Email</label>
                        <Input
                            id="email"
                            label=""
                            placeholder="Enter Email"
                            type="email"
                            {...register('email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
                                    message: 'Invalid email format',
                                },
                            })}
                            error={errors.email?.message}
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

export default ContactInformation;