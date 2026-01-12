'use client'

import React from 'react';
import { useForm } from 'react-hook-form';
import Input from '@/app/components/Input';
import Button from '@/app/components/Button';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { setUser } from '@/app/store/services/userSlice';
import { useRouter } from 'next/navigation';
import { useSigninMutation } from '@/app/store/services/api';
import Cookies from 'js-cookie';
import { toast } from 'react-toastify';
import Modal from '@/app/components/Modal';
import { useForgetPasswordMutation } from '@/app/store/services/api';


interface LoginFormInputs {
  username: string;
  password: string;
}

const Login = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormInputs>();
  const [signin, { isLoading, error }] = useSigninMutation();
  const dispatch = useDispatch();
  const router = useRouter();
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = React.useState(false);
  const [forgetPassword, { isLoading: isForgotLoading }] = useForgetPasswordMutation();
  const { register: registerForgot, handleSubmit: handleForgotSubmit, formState: { errors: forgotErrors, isSubmitting: isForgotSubmitting }, reset: resetForgot } = useForm<{ email: string }>();

  const onSubmit = async (data: LoginFormInputs) => {
    try {
      const response = await signin({
        username: data.username,
        password: data.password,
      }).unwrap();
      if (response?.data?.user) {
        dispatch(setUser({ user: response.data.user, token: response.data.tokens.access_token }));
        if (response.data.user.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/');
        }
      }
    } catch (err:any) {
  toast.error(err.data.message);
    }
  };

  const handleForgotPassword = async (data: { email: string }) => {
    try {
      await forgetPassword({ email: data.email }).unwrap();
      toast.success('Password reset link sent to your email.');
      resetForgot();
      setIsForgotPasswordOpen(false);
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed to send reset link.');
    }
  };

  return (
    <div className="flex items-center border-2 border-[var(--bright-green)] justify-center bg-[var(--pagebackground)] my-4 mx-2">
      <div className="w-full  rounded-lg p-8 flex flex-col items-center">
        <h2 className="text-3xl font-bold mb-2 text-center text-[var(--foreground)] tracking-wide">- LOG IN -</h2>
        <div className="mb-6 text-center">
          <span className="text-[var(--foreground)] font-semibold">No Account? </span>
          <Link href="/sign-up" className="text-[var(--bright-green)] font-bold hover:underline ml-1">Sign Up</Link>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-lg flex flex-col gap-6" autoComplete="off">
          <Input
            label={undefined}
            placeholder="Enter Your Username"
            autoComplete="username"
            {...register('username', { required: 'Username is required' })}
            error={errors.username?.message}
          />
          <div className="relative">
            <Input
              label={undefined}
              type="password"
              placeholder="Enter Your Password"
              autoComplete="new-password"
              {...register('password', { required: 'Password is required' })}
              error={errors.password?.message}
            />
            <button
              type="button"
              className="underline absolute right-0 -bottom-6 text-[var(--bright-green)] text-sm hover:underline bg-transparent border-none p-0"
              onClick={() => setIsForgotPasswordOpen(true)}
            >
              Forgot Password?
            </button>
          </div>
          <div className="flex justify-center mt-2">
            <Button
              type="submit"
              variant="success"
              text="Submit"
              loading={isSubmitting}
            />
          </div>
        </form>
      </div>
      <Modal
        isOpen={isForgotPasswordOpen}
        onClose={() => setIsForgotPasswordOpen(false)}
        title="Forgot Password"
        size="sm"
      >
        <form onSubmit={handleForgotSubmit(handleForgotPassword)} className="flex flex-col gap-4">
          <Input
            label="Email"
            placeholder="Enter your email"
            type="email"
            {...registerForgot('email', { required: 'Email is required' })}
            error={forgotErrors.email?.message}
            className='focus:outline-none'
          />
    <div className='flex justify-center items-center'>
            <Button
            type="submit"
            text="Send Reset Link"
            loading={isForgotLoading || isForgotSubmitting}
            variant="success"
          />
    </div>
        </form>
      </Modal>
    </div>
  );
};

export default Login;