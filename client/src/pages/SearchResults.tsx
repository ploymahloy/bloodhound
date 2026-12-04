import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Grid2x2, Map } from 'lucide-react';
import { Button, CityInput, Field, Modal, SearchMap, Select, Text } from '../components';
import { cn } from '../lib/cn';
import {
	requestCurrentPosition,
	type GeolocationCoords,
	type GeolocationResult
} from '../lib/geolocation';
import {
	DEFAULT_NEAR_RADIUS_MILES,
	getSearchMapFallbackCenter,
	searchListings,
	type SearchResultItem
} from '../lib/search';
import { SEARCH_CATEGORY_OPTIONS } from '../lib/searchCategories';

const truncate = (value: string, maxLength: number) => {
	if (value.length <= maxLength) return value;
	return `${value.slice(0, maxLength)}…`;
};

const addressQuery = (address: string, city: string) =>
	[address, city].filter(Boolean).join(', ');

const googleMapsSearchUrl = (name: string) =>
	`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;

const getResultsTitle = (q: string, city: string, usingNearYou: boolean) => {
	const qDisplay = truncate(q, 25);
	const cityDisplay = truncate(city, 25);
	if (q && city) return `Results for “${qDisplay}” in “${cityDisplay}”`;
	if (q && usingNearYou) return `Results for “${qDisplay}” within ${DEFAULT_NEAR_RADIUS_MILES} miles`;
	if (q) return `Results for “${qDisplay}”`;
	return `Results for “${cityDisplay}”`;
};

const Avatar = ({ item, className }: { item: SearchResultItem; className?: string }) => {
	const initial = item.name.charAt(0).toUpperCase();
	return (
		<div
			className={cn(
				'w-12 h-12 min-w-12 min-h-12 rounded-full flex items-center justify-center text-[length:1.125rem] font-semibold bg-surface border border-line',
				className
			)}>
			{item.avatarUrl ?
				<img src={item.avatarUrl} alt='' decoding='async' className='w-full h-full rounded-full object-cover' />
				: <span className='text-accent'>{initial}</span>}
		</div>
	);
};

type ResultsState =
	| { kind: 'idle' }
	| { kind: 'loading' }
	| { kind: 'ready'; items: SearchResultItem[] }
	| { kind: 'error'; message: string };

const categoryOptionValue = (raw: string) => {
	const needle = raw.trim().toLowerCase();
	if (!needle) return '';
	const match = SEARCH_CATEGORY_OPTIONS.find(option => option.value.toLowerCase() === needle);
	return match?.value ?? '';
};

export const SearchResults = () => {
	const [searchParams, setSearchParams] = useSearchParams();
	const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
	const [selectedProfile, setSelectedProfile] = useState<SearchResultItem | null>(null);
	const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
	const [addressCopied, setAddressCopied] = useState(false);
	const addressCopyResetRef = useRef<number | null>(null);
	const [highlightedId, setHighlightedId] = useState<string | null>(null);
	const [query, setQuery] = useState('');
	const [cityInput, setCityInput] = useState('');
	const [showEmptyError, setShowEmptyError] = useState(false);
	const [userLocation, setUserLocation] = useState<GeolocationResult>({ status: 'idle' });
	const [resultsState, setResultsState] = useState<ResultsState>({ kind: 'idle' });
	const listRef = useRef<HTMLDivElement | null>(null);
	const listItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
	const q = searchParams.get('q') ?? '';
	const city = searchParams.get('city') ?? '';
	const hasSearch = Boolean(q.trim() || city.trim());
	const needsUserLocation = hasSearch && !city.trim();
	const nearCoords: GeolocationCoords | undefined =
		userLocation.status === 'ready' ? userLocation.coords : undefined;
	const locationPending = needsUserLocation && (userLocation.status === 'idle' || userLocation.status === 'pending');
	const locationUnavailable = needsUserLocation && userLocation.status === 'unavailable';
	const results = resultsState.kind === 'ready' ? resultsState.items : [];
	const mapFallbackCenter = useMemo(
		() => getSearchMapFallbackCenter(city, nearCoords),
		[city, nearCoords]
	);

	useEffect(() => {
		setQuery(categoryOptionValue(q));
		setCityInput(city);
		setShowEmptyError(false);
	}, [q, city]);

	useEffect(() => {
		if (!hasSearch || (needsUserLocation && !nearCoords)) {
			setResultsState({ kind: 'idle' });
			return;
		}

		let cancelled = false;
		setResultsState({ kind: 'loading' });
		void searchListings({
			q,
			city,
			near: nearCoords ? { ...nearCoords, radiusMiles: DEFAULT_NEAR_RADIUS_MILES } : undefined
		})
			.then(items => {
				if (!cancelled) setResultsState({ kind: 'ready', items });
			})
			.catch(() => {
				if (!cancelled) setResultsState({ kind: 'error', message: 'Search failed' });
			});

		return () => {
			cancelled = true;
		};
	}, [hasSearch, needsUserLocation, nearCoords, city, q]);

	useEffect(() => {
		if (!needsUserLocation) {
			setUserLocation({ status: 'idle' });
			return;
		}

		let cancelled = false;
		setUserLocation({ status: 'pending' });
		void requestCurrentPosition().then(result => {
			if (!cancelled) setUserLocation(result);
		});

		return () => {
			cancelled = true;
		};
	}, [needsUserLocation, q]);

	useEffect(() => {
		if (typeof window === 'undefined') return;
		const stored = window.localStorage.getItem('searchResultsMobileView');
		if (stored === 'list' || stored === 'map') {
			setMobileView(stored);
		}
	}, []);

	useEffect(() => {
		if (typeof window === 'undefined') return;
		window.localStorage.setItem('searchResultsMobileView', mobileView);
	}, [mobileView]);

	useEffect(() => {
		setIsProfileModalOpen(false);
		setSelectedProfile(null);
		setHighlightedId(null);
		setAddressCopied(false);
		if (addressCopyResetRef.current !== null) {
			window.clearTimeout(addressCopyResetRef.current);
			addressCopyResetRef.current = null;
		}
	}, [q, city]);

	useEffect(() => {
		return () => {
			if (addressCopyResetRef.current !== null) {
				window.clearTimeout(addressCopyResetRef.current);
			}
		};
	}, []);

	useEffect(() => {
		const list = listRef.current;
		if (!list) return;

		let timer = 0;
		const onScroll = () => {
			list.setAttribute('data-scrolling', '');
			window.clearTimeout(timer);
			timer = window.setTimeout(() => {
				list.removeAttribute('data-scrolling');
			}, 120);
		};

		list.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			list.removeEventListener('scroll', onScroll);
			window.clearTimeout(timer);
			list.removeAttribute('data-scrolling');
		};
	}, [resultsState.kind]);

	useEffect(() => {
		if (!highlightedId) return;
		listItemRefs.current[highlightedId]?.scrollIntoView({ block: 'nearest' });
	}, [highlightedId]);

	const openProfile = (item: SearchResultItem) => {
		setHighlightedId(item.id);
		setSelectedProfile(item);
		setIsProfileModalOpen(true);
		setAddressCopied(false);
	};

	const closeProfile = () => {
		setIsProfileModalOpen(false);
		setAddressCopied(false);
		if (addressCopyResetRef.current !== null) {
			window.clearTimeout(addressCopyResetRef.current);
			addressCopyResetRef.current = null;
		}
	};

	const copyAddress = (address: string, cityName: string) => {
		void navigator.clipboard
			.writeText(addressQuery(address, cityName))
			.then(() => {
				setAddressCopied(true);
				if (addressCopyResetRef.current !== null) {
					window.clearTimeout(addressCopyResetRef.current);
				}
				addressCopyResetRef.current = window.setTimeout(() => {
					setAddressCopied(false);
					addressCopyResetRef.current = null;
				}, 2000);
			})
			.catch(() => {
				setAddressCopied(false);
			});
	};

	const handleMapSelect = (item: { id: string }) => {
		const match = results.find(result => result.id === item.id);
		if (match) openProfile(match);
	};

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const qValue = query.trim();
		const cityValue = cityInput.trim();

		if (!qValue && !cityValue) {
			setShowEmptyError(true);
			return;
		}

		const next: Record<string, string> = {};
		if (qValue) next.q = qValue;
		if (cityValue) next.city = cityValue;
		setSearchParams(next);
	};

	return (
		<div
			className='group/page flex-1 min-h-0 overflow-hidden flex flex-col items-stretch'
			data-view={mobileView}>
			{/* Form */}
			<form className='flex shrink-0 flex-row items-start flex-wrap gap-3 px-8 py-6 bg-transparent max900:px-6' onSubmit={handleSubmit} noValidate>
				<Field
					className='mb-0 flex-[1_1_10rem] min-w-32 max900:flex-[1_1_calc(50%_-_0.75rem)] max900:min-w-0 max480:flex-[1_1_100%]'
					label='I need a...'
					htmlFor='search-query'
					srOnlyLabel
					error={showEmptyError}
					hint={showEmptyError ? 'Choose what you’re looking for or enter a city.' : undefined}>
					<Select
						id='search-query'
						name='q'
						value={query}
						options={SEARCH_CATEGORY_OPTIONS}
						onChange={e => {
							setQuery(e.target.value);
							if (showEmptyError) setShowEmptyError(false);
						}}
						className={cn('text-[1rem] h-11', !query && 'text-faint [&_option]:text-ink')}
					/>
				</Field>

				<Field className='mb-0 flex-[1_1_10rem] min-w-32 max900:flex-[1_1_calc(50%_-_0.75rem)] max900:min-w-0 max480:flex-[1_1_100%]' label='City' htmlFor='search-city' srOnlyLabel>
					<CityInput
						id='search-city'
						name='city'
						placeholder='City, state, or zip (or leave blank for nearby)'
						value={cityInput}
						onValueChange={value => {
							setCityInput(value);
							if (showEmptyError) setShowEmptyError(false);
						}}
						className='text-[1rem] h-11'
					/>
				</Field>

				<Button type='submit' size='lg' className='flex-none h-11 px-6 max900:flex-auto'>
					Search
				</Button>
				<Button
					type='button'
					className='hidden flex-none h-11 rounded-lg bg-body text-muted cursor-pointer hover:text-on-accent max900:flex max900:items-center max900:justify-center'
					onClick={() => setMobileView(prev => (prev === 'list' ? 'map' : 'list'))}
					aria-label={mobileView === 'list' ? 'Show map view' : 'Show list view'}>
					{mobileView === 'list' ?
						<Map size={24} aria-hidden='true' />
						: <Grid2x2 size={24} aria-hidden='true' />}
				</Button>
			</form>

			{/* List + Map */}
			{hasSearch && locationPending && (
				<Text className='w-fit mt-8 mx-auto mb-0 px-6 text-ink'>Finding listings near you…</Text>
			)}

			{hasSearch && locationUnavailable && (
				<Text className='w-fit mt-8 mx-auto mb-0 px-6 text-ink'>
					Location access is needed to search nearby. Allow location or enter a city.
				</Text>
			)}

			{hasSearch && !locationPending && !locationUnavailable && resultsState.kind === 'loading' && (
				<Text className='w-fit mt-8 mx-auto mb-0 px-6 text-ink'>Searching…</Text>
			)}

			{hasSearch && !locationPending && !locationUnavailable && resultsState.kind === 'error' && (
				<Text className='w-fit mt-8 mx-auto mb-0 px-6 text-ink'>{resultsState.message}</Text>
			)}

			{hasSearch && !locationPending && !locationUnavailable && resultsState.kind === 'ready' && (
				<div className='flex-1 min-h-0 overflow-hidden flex flex-row max900:flex-col-reverse'>
					<div className='pt-2 px-8 pb-6 bg-transparent flex-[1_1_35%] min-h-0 overflow-hidden flex flex-col max900:px-6 max900:pb-4 max900:group-data-[view=map]/page:hidden'>
						<h1 className='shrink-0 text-ink text-[length:1.25rem] mb-4'>
							{getResultsTitle(q, city, Boolean(nearCoords))}
						</h1>
						<div className='group/list flex-1 min-h-0 overflow-y-auto bg-transparent empty:flex-none' ref={listRef}>
							{results.map(item => (
								<button
									type='button'
									key={item.id}
									ref={node => {
										listItemRefs.current[item.id] = node;
									}}
									className={cn(
										'relative flex gap-4 p-4 mb-3 w-full text-left cursor-pointer rounded-md bg-body',
										'border border-line border-l-[3px] border-l-accent [contain:paint]',
										'transition-[border-color,background-color] duration-150 ease-[ease] hover:bg-hover',
										'focus-visible:outline-none focus-visible:border-accent focus-visible:shadow-[0_0_0_1px_var(--color-accent)]',
										'group-data-[scrolling]/list:pointer-events-none group-data-[scrolling]/list:transition-none',
										highlightedId === item.id &&
											'outline-none border-accent shadow-[0_0_0_1px_var(--color-accent)] bg-hover'
									)}
									aria-current={highlightedId === item.id ? 'true' : undefined}
									onClick={() => openProfile(item)}>
									<Avatar item={item} />
									<div className='flex-1 min-w-0'>
										<Text className='text-[length:1rem] font-medium m-0'>{item.name}</Text>
										<Text className='text-[0.875rem] text-muted mt-1 mb-0'>{item.service}</Text>
									</div>
								</button>
							))}
						</div>
						{results.length === 0 && <Text className='w-fit mt-8 mx-auto mb-0 px-6 text-ink'>No results.</Text>}
					</div>

					<div className='relative isolate flex-[1_1_65%] min-h-0 overflow-hidden bg-[#05070a] max900:group-data-[view=list]/page:hidden'>
						<SearchMap
							items={results}
							selectedId={highlightedId}
							fallbackCenter={mapFallbackCenter}
							onSelect={handleMapSelect}
						/>
					</div>
				</div>
			)}

			{!hasSearch && (
				<Text className='w-fit mt-8 mx-auto mb-0 px-6 text-ink'>Enter what you’re looking for or a city to see results.</Text>
			)}

			<Modal
				isOpen={isProfileModalOpen && !!selectedProfile}
				onClose={closeProfile}
				title={selectedProfile ? selectedProfile.name : undefined}>
				{selectedProfile && (
					<div className='flex flex-col gap-4 max900:gap-[0.875rem]'>
						<div className='flex items-center gap-3 max600:flex-col max600:items-center'>
							<Avatar
								item={selectedProfile}
								className='max600:size-20 max600:min-w-20 max600:min-h-20 max600:text-[length:1.75rem]'
							/>
							<div className='flex flex-col gap-0.5 max600:text-center'>
								<Text className='font-semibold text-[length:1rem] m-0 max900:text-[length:1.05rem]'>{selectedProfile.name}</Text>
								<Text className='text-[0.875rem] text-faint m-0 capitalize'>{selectedProfile.service}</Text>
							</div>
						</div>

						<div className='flex flex-col gap-1 py-2.5 px-3 rounded-lg bg-[rgba(8,47,73,0.9)] border border-[rgba(56,189,248,0.7)] max900:p-2.5'>
							<Text className='mb-1 text-[0.75rem] tracking-[0.05em] uppercase text-muted'>Contact</Text>
							{selectedProfile.address && (
								<Text className='flex flex-wrap gap-1 m-0 text-[0.9rem]'>
									<span className='font-medium text-muted'>Address:</span>
									<a
										className='text-accent no-underline hover:underline max900:hidden'
										href={googleMapsSearchUrl(selectedProfile.name)}
										target='_blank'
										rel='noopener noreferrer'>
										{selectedProfile.address}
									</a>
									<span className='hidden flex-wrap items-center gap-2 max900:inline-flex'>
										<span>{selectedProfile.address}</span>
										<button
											type='button'
											className='font-inherit border-0 p-0 bg-transparent text-accent text-[length:0.9rem] cursor-pointer underline'
											onClick={() => {
												if (selectedProfile.address) {
													copyAddress(selectedProfile.address, selectedProfile.city);
												}
											}}>
											{addressCopied ? 'Copied' : 'Copy'}
										</button>
									</span>
								</Text>
							)}
							<Text className='flex flex-wrap gap-1 m-0 text-[0.9rem]'>
								<span className='font-medium text-muted'>Phone:</span>
								<a href={`tel:${selectedProfile.phone}`} className='text-accent no-underline hover:underline'>
									{selectedProfile.phone}
								</a>
							</Text>
						</div>
					</div>
				)}
			</Modal>
		</div>
	);
}
