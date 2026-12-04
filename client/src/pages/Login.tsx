import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Text } from '../components';
import { useAuth } from '../lib/auth';

export const Login = () => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const { status } = useAuth();
	const showError = searchParams.get('error') === '1';

	useEffect(() => {
		if (status === 'authenticated') {
			navigate('/', { replace: true });
		}
	}, [status, navigate]);

	const continueWithGoogle = () => {
		window.location.href = '/api/auth/google';
	};

	if (status === 'loading' || status === 'authenticated') {
		return (
			<div className='flex-1 max-w-[1280px] mx-auto flex flex-col justify-center-safe px-5 pb-6'>
				<section className='w-full max-w-md mx-auto flex flex-col items-stretch gap-4 text-center'>
					<Text className='text-muted text-center'>Loading…</Text>
				</section>
			</div>
		);
	}

	return (
		<div className='flex-1 max-w-[1280px] mx-auto flex flex-col justify-center-safe px-5 pb-6'>
			<section className='w-full max-w-md mx-auto flex flex-col items-stretch gap-4 text-center'>
				<Link to='/' className='font-display text-[length:clamp(2.5rem,1rem_+_6vw,3.5rem)] font-normal leading-[1.1] text-ink no-underline hover:text-accent hover:underline'>
					Bloodhound
				</Link>
				<p className='m-0 text-[1.05rem] leading-[1.45] text-muted'>Sign in to manage your presence on the map.</p>
				{showError && (
					<p className='m-0 text-error text-[0.95rem]' role='alert'>
						Sign-in failed
					</p>
				)}
				<Button type='button' size='lg' className='w-full mt-2' onClick={continueWithGoogle}>
					Continue with Google
				</Button>
			</section>
		</div>
	);
};
