import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import * as yup from 'yup';

import Button from '../../components/common/Button';
import InputField from '../../components/common/InputField';
import { useAuth } from '../../context/AuthContext';

const loginSchema = yup.object().shape({
    username: yup.string().required('Username is required'),
    password: yup.string().required('Password is required')
});

function LoginPage() {
    const { isAuthenticated, login, loading, authError } = useAuth();
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({ resolver: yupResolver(loginSchema) });

    const onSubmit = async (data) => {
        const result = await login(data.username, data.password);
        if (result.success) navigate('/dashboard', { replace: true });
    };

    if (isAuthenticated) return <Navigate to="/dashboard" replace />;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full bg-white p-8 shadow rounded">
                <h2 className="text-2xl font-bold text-center mb-4">
                    Login to Project Manager
                </h2>

                <p className="text-center text-sm mb-6">
                    No account?{' '}
                    <Link to="/register" className="text-indigo-600">
                        Register here
                    </Link>
                </p>

                {authError && (
                    <div className="bg-red-100 text-red-700 p-2 rounded mb-4">
                        {authError}
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <InputField
                        label="Username"
                        name="username"
                        type="text"
                        {...register('username')}
                        error={errors.username}
                    />

                    <InputField
                        label="Password"
                        name="password"
                        type="password"
                        {...register('password')}
                        error={errors.password}
                    />

                    <Button type="submit" fullWidth isLoading={loading}>
                        Login
                    </Button>
                </form>
            </div>
        </div>
    );
}

export default LoginPage;
