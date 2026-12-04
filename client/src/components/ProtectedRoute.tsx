import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { Text } from './Text';

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
	const { status } = useAuth();

	if (status === 'loading') {
		return (
			<div className='flex-1 flex items-center justify-center px-5 pb-6'>
				<Text className='text-muted text-center'>Loading…</Text>
			</div>
		);
	}

	if (status === 'anonymous') {
		return <Navigate to='/login' replace />;
	}

	return children;
};
