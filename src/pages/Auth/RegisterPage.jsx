// src/pages/Auth/RegisterPage.jsx

import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import * as yup from 'yup';

import Button from '../../components/common/Button';
import InputField from '../../components/common/InputField';
import axiosClient from '../../api/axiosClient';

/* =======================
   Validation Schema
======================= */
const registerSchema = yup.object().shape({
    full_name: yup.string().required('Full name is required'),
    email: yup.string().email('Invalid email address').required('Email is required'),
    password: yup
        .string()
        .min(8, 'Password must be at least 8 characters')
        .required('Password is required'),
    password2: yup
        .string()
        .oneOf([yup.ref('password'), null], 'Passwords must match')
        .required('Confirm password is required'),
    role: yup.string().required('Role is required'),
});

function RegisterPage() {
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState(null);

    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        setValue, // ✅ REQUIRED for file input
        formState: { errors },
    } = useForm({
        resolver: yupResolver(registerSchema),
    });

    /* =======================
       Submit Handler (UPDATED)
    ======================= */
    const onSubmit = async (data) => {
        setLoading(true);
        setError(null);

        try {
            // ✅ Convert everything to FormData
            const form = new FormData();

            Object.entries(data).forEach(([key, value]) => {
                if (value !== null && value !== undefined) {
                    form.append(key, value);
                }
            });

            // ✅ Send multipart/form-data
            await axiosClient.post('/auth/register/', form);

            navigate('/login', { replace: true });
        } catch (err) {
            console.error(err);
            setError('Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 p-10 bg-white shadow-xl rounded-lg border border-gray-100">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Create a New Account
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Or{' '}
                        <Link
                            to="/login"
                            className="font-medium text-indigo-600 hover:text-indigo-500"
                        >
                            Sign in to your existing account
                        </Link>
                    </p>
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
                        {error}
                    </div>
                )}

                <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
                    <div className="space-y-4">
                        <InputField
                            label="Full Name"
                            {...register('full_name')}
                            error={errors.full_name}
                        />
                        <InputField
                            label="Email address"
                            type="email"
                            {...register('email')}
                            error={errors.email}
                        />
                        <InputField
                            label="Password"
                            type="password"
                            {...register('password')}
                            error={errors.password}
                        />
                        <InputField
                            label="Confirm Password"
                            type="password"
                            {...register('password2')}
                            error={errors.password2}
                        />
                        <InputField
                            label="Role (admin / pm / member)"
                            {...register('role')}
                            error={errors.role}
                        />

                        {/* ✅ Profile Image Upload (SAFE & UI-PRESERVED) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Profile Image (optional)
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    setValue('profile_image', e.target.files[0])
                                }
                                className="block w-full text-sm text-gray-600"
                            />
                        </div>
                    </div>

                    <Button type="submit" fullWidth isLoading={loading} size="lg">
                        Register Account
                    </Button>
                </form>
            </div>
        </div>
    );
}

export default RegisterPage;
