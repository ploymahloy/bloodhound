import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Field, Input, Radio, Select, Textarea } from '../components';
import { SEARCH_CATEGORY_OPTIONS } from '../lib/searchCategories';

type ListingTypeValue = 'individual' | 'business';

const FIXED_ERRORS = {
	missing: 'Fill in all required fields.',
	unauthorized: 'Sign in to create a listing.',
	location: 'Could not find that location',
	generic: 'Could not create listing'
} as const;

const parseCreateError = async (response: Response) => {
	if (response.status === 401) return FIXED_ERRORS.unauthorized;
	try {
		const data = (await response.json()) as { error?: string };
		if (data.error === 'Could not find that location') return FIXED_ERRORS.location;
		if (data.error === 'Missing required fields' || data.error === 'Invalid listing type' || data.error === 'Invalid service category') {
			return FIXED_ERRORS.missing;
		}
	} catch {
		// Use the generic sentence when the body is not JSON.
	}
	return FIXED_ERRORS.generic;
};

export const CreateListing = () => {
	const navigate = useNavigate();
	const [name, setName] = useState('');
	const [type, setType] = useState<ListingTypeValue>('individual');
	const [service, setService] = useState('');
	const [servicesText, setServicesText] = useState('');
	const [address, setAddress] = useState('');
	const [city, setCity] = useState('');
	const [phone, setPhone] = useState('');
	const [promo, setPromo] = useState('');
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError(null);

		const trimmedName = name.trim();
		const trimmedService = service.trim();
		const trimmedCity = city.trim();
		const trimmedPhone = phone.trim();

		if (!trimmedName || !trimmedService || !trimmedCity || !trimmedPhone) {
			setError(FIXED_ERRORS.missing);
			return;
		}

		const services = servicesText
			.split(',')
			.map(item => item.trim())
			.filter(Boolean);

		setSubmitting(true);
		try {
			const response = await fetch('/api/listings', {
				method: 'POST',
				credentials: 'include',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: trimmedName,
					type,
					service: trimmedService,
					services,
					address: address.trim() || undefined,
					city: trimmedCity,
					phone: trimmedPhone,
					promo: promo.trim() || undefined
				})
			});

			if (!response.ok) {
				setError(await parseCreateError(response));
				return;
			}

			const params = new URLSearchParams({
				q: trimmedService,
				city: trimmedCity
			});
			navigate(`/search?${params.toString()}`);
		} catch {
			setError(FIXED_ERRORS.generic);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className='flex-1 max-w-[1280px] mx-auto flex flex-col px-5 pb-6'>
			<section className='w-full max-w-lg mx-auto flex flex-col gap-2'>
				<h1 className='m-0 text-[length:clamp(1.5rem,0.4rem_+_3.5vw,1.85rem)] font-semibold leading-[1.15] text-ink text-center'>Add a listing</h1>
				<p className='mb-1 text-[0.95rem] leading-[1.35] text-muted text-center'>Show up when people search your city.</p>

				<form className='flex flex-col gap-2' onSubmit={event => void handleSubmit(event)} noValidate>
					<Field className='mb-0' label='Name' htmlFor='listing-name' error={Boolean(error && !name.trim())}>
						<Input
							id='listing-name'
							name='name'
							value={name}
							onChange={e => setName(e.target.value)}
							autoComplete='organization'
							required
						/>
					</Field>

					<fieldset className='m-0 p-0 border-0'>
						<legend className='mb-[0.35rem] px-0.5 text-[0.875rem] font-medium text-ink'>Type</legend>
						<div className='flex flex-wrap gap-3'>
							<Radio
								name='type'
								value='individual'
								label='Individual'
								checked={type === 'individual'}
								onChange={() => setType('individual')}
							/>
							<Radio
								name='type'
								value='business'
								label='Business'
								checked={type === 'business'}
								onChange={() => setType('business')}
							/>
						</div>
					</fieldset>

					<Field className='mb-0' label='Category' htmlFor='listing-service'>
						<Select
							id='listing-service'
							name='service'
							value={service}
							options={SEARCH_CATEGORY_OPTIONS}
							onChange={e => setService(e.target.value)}
							className={service ? undefined : 'text-faint [&_option]:text-ink'}
							required
						/>
					</Field>

					<Field
						className='mb-0'
						label='Services'
						htmlFor='listing-services'
						hint='Optional. Comma-separated list of services you offer.'>
						<Input
							id='listing-services'
							name='services'
							value={servicesText}
							onChange={e => setServicesText(e.target.value)}
							placeholder='Session recording, Live gigs'
						/>
					</Field>

					<Field className='mb-0' label='Address' htmlFor='listing-address' hint='Optional street address.'>
						<Input
							id='listing-address'
							name='address'
							value={address}
							onChange={e => setAddress(e.target.value)}
							autoComplete='street-address'
						/>
					</Field>

					<Field className='mb-0' label='City' htmlFor='listing-city'>
						<Input
							id='listing-city'
							name='city'
							value={city}
							onChange={e => setCity(e.target.value)}
							placeholder='City, state'
							autoComplete='address-level2'
							required
						/>
					</Field>

					<Field className='mb-0' label='Phone' htmlFor='listing-phone'>
						<Input
							id='listing-phone'
							name='phone'
							type='tel'
							value={phone}
							onChange={e => setPhone(e.target.value)}
							autoComplete='tel'
							required
						/>
					</Field>

					<Field className='mb-0' label='Promo' htmlFor='listing-promo' hint='Optional short offer or note.'>
						<Textarea
							id='listing-promo'
							name='promo'
							value={promo}
							onChange={e => setPromo(e.target.value)}
							rows={3}
						/>
					</Field>

					{error && (
						<p className='m-0 text-error text-[0.9rem]' role='alert'>
							{error}
						</p>
					)}

					<Button type='submit' size='lg' className='w-full mt-[0.15rem]' disabled={submitting}>
						{submitting ? 'Creating…' : 'Create listing'}
					</Button>
				</form>
			</section>
		</div>
	);
};
