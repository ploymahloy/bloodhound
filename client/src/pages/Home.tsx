import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, CityInput, Field, Select } from '../components';
import { cn } from '../lib/cn';
import { SEARCH_CATEGORY_OPTIONS, SEARCH_HEADLINE_TERMS } from '../lib/searchCategories';

const ROTATE_INTERVAL_MS = 2800;
const inputClass = 'text-[16px] sm:h-11';

export const Home = () => {
	const navigate = useNavigate();
	const [termIndex, setTermIndex] = useState(0);
	const [query, setQuery] = useState('');
	const [city, setCity] = useState('');
	const [showEmptyError, setShowEmptyError] = useState(false);

	useEffect(() => {
		if (typeof window === 'undefined') return;
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		if (media.matches) return;

		const id = window.setInterval(() => {
			setTermIndex(index => (index + 1) % SEARCH_HEADLINE_TERMS.length);
		}, ROTATE_INTERVAL_MS);

		return () => window.clearInterval(id);
	}, []);

	const currentTerm = SEARCH_HEADLINE_TERMS[termIndex];

	const fillKeywordFromTerm = () => {
		setQuery(currentTerm);
		setShowEmptyError(false);
	};

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const qValue = query.trim();
		const cityValue = city.trim();

		if (!qValue && !cityValue) {
			setShowEmptyError(true);
			return;
		}

		const params = new URLSearchParams();
		if (qValue) params.set('q', qValue);
		if (cityValue) params.set('city', cityValue);
		navigate(`/search?${params.toString()}`);
	};

	return (
		<div className='flex-1 w-full max-w-[1280px] mx-auto flex flex-col justify-center-safe px-5 pb-6 sm:px-8 sm:pb-8'>
			<section className='relative w-full max-w-[40rem] mx-auto sm:max-w-[52rem]'>
				<h1 className='mb-[clamp(1.25rem,2vw,1.75rem)] text-[length:clamp(2rem,0.4rem_+_7.5vw,2.5rem)] font-semibold leading-[1.15] text-center text-ink sm:text-[length:2.5rem] sm:text-left min960:text-[length:3rem]'>
					<span className='inline'>Search for a{' '}</span>
					<button
						type='button'
						className='font-inherit block p-0 mx-auto bg-none font-semibold text-accent text-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent focus-visible:rounded-sm sm:inline sm:text-left'
						onClick={fillKeywordFromTerm}
						aria-label={`Use “${currentTerm}” as the search term`}
						tabIndex={-1}>
						<span key={termIndex} className='inline-block animate-word-in motion-reduce:animate-none' aria-live='polite'>
							{currentTerm}
						</span>
					</button>
				</h1>

				<form className='flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4' onSubmit={handleSubmit} noValidate>
					<Field
						className='mb-0 flex-auto sm:flex-[1_1_0] sm:min-w-0'
						label='I need a...'
						htmlFor='home-query'
						srOnlyLabel
						error={showEmptyError}
						hint={showEmptyError ? 'Choose what you’re looking for or enter a city.' : undefined}>
						<Select
							id='home-query'
							name='q'
							value={query}
							options={SEARCH_CATEGORY_OPTIONS}
							onChange={e => {
								setQuery(e.target.value);
								if (showEmptyError) setShowEmptyError(false);
							}}
							className={cn(inputClass, !query && 'text-faint [&_option]:text-ink')}
						/>
					</Field>

					<Field className='mb-0 flex-auto sm:flex-[1_1_0] sm:min-w-0' label='City' htmlFor='home-city' srOnlyLabel>
						<CityInput
							id='home-city'
							name='city'
							placeholder='City, state, or zip (or leave blank for nearby listings)'
							value={city}
							onValueChange={value => {
								setCity(value);
								if (showEmptyError) setShowEmptyError(false);
							}}
							className={inputClass}
						/>
					</Field>

					<Button type='submit' size='lg' className='w-full sm:w-auto sm:flex-none sm:h-11 sm:px-6'>
						Search
					</Button>
				</form>
			</section>
		</div>
	);
}
