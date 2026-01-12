'use client'

import React, { forwardRef, useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  containerClassName?: string;
  inputClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      icon,
      className = "",
      containerClassName = "",
      inputClassName = "",
      type = "text",
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPasswordType = type === "password";

    return (
      <div className={`min-w-80 max-w-80 mb-2 ${containerClassName}`}>
        {label && (
          <label className="block mb-1 font-medium text-[var(--foreground)]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && <span className="absolute left-3 text-lg text-gray-400">{icon}</span>}
          <input
            ref={ref}
            {...props}
            type={isPasswordType ? (showPassword ? "text" : "password") : type}
            className={`w-full bg-white text-black focus:outline-none px-3 py-2 border border-gray-300  placeholder-gray-400 transition-all duration-200 ${icon ? 'pl-10' : ''} ${inputClassName} ${className}`}
          />
          {isPasswordType && (
            <button
              type="button"
              tabIndex={-1}
              className="absolute right-3 text-xl text-black hover:text-[var(--bright-green)] focus:outline-none"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <IoEyeOffOutline /> : <IoEyeOutline />}
            </button>
          )}
        </div>
        {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
      </div>
    );
  }
);
Input.displayName = "Input";

export default Input;


// 'use client'

// import React, { forwardRef, useState } from "react";
// import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";

// interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
//   label?: string;
//   error?: string;
//   icon?: React.ReactNode;
//   containerClassName?: string;
//   inputClassName?: string;
// }

// const Input = forwardRef<HTMLInputElement, InputProps>(
//   (
//     {
//       label,
//       error,
//       icon,
//       type = "text",
//       className = "",
//       containerClassName = "",
//       inputClassName = "",
//       ...props
//     },
//     ref
//   ) => {
//     const [showPassword, setShowPassword] = useState(false);
//     const isPassword = type === "password";

//     return (
//       <div className={`w-full mb-2 ${containerClassName}`}>
//         {label && (
//           <label className="block mb-1 font-medium text-[var(--foreground)]">
//             {label}
//           </label>
//         )}
//         <div className="relative flex items-center">
//           {icon && <span className="absolute left-3 text-lg text-gray-400">{icon}</span>}
//           <input
//             ref={ref}
//             type={isPassword ? (showPassword ? "text" : "password") : type}
//             className={`w-full bg-white text-black px-3 py-2 border border-gray-300 focus:border-[var(--bright-green)] focus:ring-2 focus:ring-[var(--bright-green)] placeholder-gray-400 transition-all duration-200 ${icon ? 'pl-10' : ''} ${inputClassName} ${className}`}
//             {...props}
//           />
//           {isPassword && (
//             <button
//               type="button"
//               tabIndex={-1}
//               className="absolute right-3 text-xl text-black hover:text-[var(--bright-green)] focus:outline-none"
//               onClick={() => setShowPassword((v) => !v)}
//             >
//               {showPassword ? <IoEyeOffOutline /> : <IoEyeOutline />}
//             </button>
//           )}
//         </div>
//         {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
//       </div>
//     );
//   }
// );

// Input.displayName = "Input";

// export default Input;