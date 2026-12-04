import { useEffect, useState } from 'react';
import { Button, Message } from '../components';

type HealthResponse = {
	status: 'ok' | 'error';
	client: boolean;
	api: boolean;
	database: boolean;
	error?: string;
};

type LoadState =
	| { kind: 'idle' }
	| { kind: 'loading' }
	| { kind: 'ok'; data: HealthResponse }
	| { kind: 'error'; message: string; data?: HealthResponse };

export const Health = () => {
	const [state, setState] = useState<LoadState>({ kind: 'idle' });

	const checkHealth = async () => {
		setState({ kind: 'loading' });
		try {
			const response = await fetch('/api/health');
			const data = (await response.json()) as HealthResponse;
			if (!response.ok) {
				setState({
					kind: 'error',
					message: 'Database unreachable',
					data,
				});
				return;
			}
			setState({ kind: 'ok', data });
		} catch {
			setState({ kind: 'error', message: 'Database unreachable' });
		}
	};

	useEffect(() => {
		void checkHealth();
	}, []);

	const data = state.kind === 'ok' || state.kind === 'error' ? state.data : undefined;
	const clientOk = true;
	const apiOk = state.kind === 'ok' || (state.kind === 'error' && Boolean(data));
	const databaseOk = data?.database === true;

	return (
		<div className='flex-1 max-w-[1280px] mx-auto flex flex-col justify-center-safe px-5 pb-6'>
			<section className='w-full max-w-md mx-auto'>
				<h1 className='mb-2 text-[length:clamp(1.75rem,0.4rem_+_4vw,2.25rem)] font-semibold leading-[1.2] text-ink'>Local stack check</h1>
				<p className='mb-6 text-muted leading-normal'>
					Client → API → database connectivity for local development.
				</p>

				<ul className='mb-6 flex flex-col gap-3' aria-live='polite'>
					<li className='flex items-center justify-between gap-4 py-3 border-b border-line text-ink'>
						<span>Client</span>
						{clientOk ? (
							<Message variant='success'>connected</Message>
						) : (
							<Message variant='error'>unreachable</Message>
						)}
					</li>
					<li className='flex items-center justify-between gap-4 py-3 border-b border-line text-ink'>
						<span>API</span>
						{state.kind === 'loading' || state.kind === 'idle' ? (
							<span className='text-muted'>checking…</span>
						) : apiOk ? (
							<Message variant='success'>connected</Message>
						) : (
							<Message variant='error'>unreachable</Message>
						)}
					</li>
					<li className='flex items-center justify-between gap-4 py-3 border-b border-line text-ink'>
						<span>Database</span>
						{state.kind === 'loading' || state.kind === 'idle' ? (
							<span className='text-muted'>checking…</span>
						) : databaseOk ? (
							<Message variant='success'>connected</Message>
						) : (
							<Message variant='error'>unreachable</Message>
						)}
					</li>
				</ul>

				{state.kind === 'error' && (
					<p className='mb-5 text-error leading-[1.4]' role='alert'>
						{state.message}
					</p>
				)}

				<Button onClick={() => void checkHealth()} disabled={state.kind === 'loading'}>
					{state.kind === 'loading' ? 'Checking…' : 'Check again'}
				</Button>
			</section>
		</div>
	);
};
