import { useState, type KeyboardEvent } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { useAuth } from '../lib/auth';

const MENU_ID = 'navbar-menu';

const linkClass =
	'block py-3 px-4 text-ink no-underline border-l-[3px] border-l-transparent rounded-r-sm ' +
	'transition-[color,border-color,background-color] duration-150 ease-[ease] motion-reduce:transition-none ' +
	'hover:text-accent hover:no-underline hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const getLinkClass = ({ isActive }: { isActive: boolean }) =>
	cn(linkClass, isActive && 'text-accent border-l-accent');

export const Navbar = () => {
	const [isOpen, setIsOpen] = useState(false);
	const { user, status, logout } = useAuth();

	const closeMenu = () => {
		setIsOpen(false);
	};

	const toggleMenu = () => {
		setIsOpen(open => !open);
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key === 'Escape' && isOpen) {
			closeMenu();
		}
	};

	const handleLogout = () => {
		void logout().then(closeMenu);
	};

	return (
		<div className='sticky top-0 shrink-0 z-1' onKeyDown={handleKeyDown}>
			<header className='flex items-center justify-between p-6 bg-transparent'>
				<NavLink to='/' className='font-display text-[length:1.75rem] font-normal text-ink no-underline hover:text-accent hover:no-underline focus-visible:rounded-sm min960:text-[length:2.5rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent' end>
					Bloodhound
				</NavLink>
				<button
					type='button'
					className='inline-flex items-center justify-center size-12 p-0 rounded-md bg-transparent text-ink cursor-pointer hover:bg-hover hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
					aria-expanded={isOpen}
					aria-controls={MENU_ID}
					aria-label={isOpen ? 'Close menu' : 'Open menu'}
					onClick={toggleMenu}>
					{isOpen ? <X size={24} aria-hidden /> : <Menu size={24} aria-hidden />}
				</button>
			</header>

			<div
				className={cn(
					'hidden fixed inset-0 bg-[rgba(10,10,10,0.7)] opacity-100 z-1',
					'transition-opacity duration-200 ease-[ease] motion-reduce:transition-none',
					isOpen && 'block'
				)}
				onClick={closeMenu}
				aria-hidden={!isOpen}
			/>

			<aside
				id={MENU_ID}
				className={cn(
					'fixed top-0 right-0 z-1 w-68 h-dvh pt-10 px-4 pb-6 bg-surface translate-x-full',
					'transition-transform duration-200 ease-[ease] motion-reduce:transition-none',
					isOpen && 'translate-x-0'
				)}
				data-nav-open={isOpen ? '' : undefined}
				role='dialog'
				aria-modal={isOpen}
				aria-label='Menu'
				aria-hidden={!isOpen}
				inert={!isOpen}>
				{isOpen && (
					<nav className='flex flex-col gap-1' aria-label='Site'>
						<NavLink
							to='/'
							end
							autoFocus
							className={getLinkClass}
							onClick={closeMenu}>
							Home
						</NavLink>
						<NavLink
							to='/search'
							className={getLinkClass}
							onClick={closeMenu}>
							Search
						</NavLink>
						<NavLink
							to='/health'
							className={getLinkClass}
							onClick={closeMenu}>
							Health
						</NavLink>
						{status === 'authenticated' && user ? (
							<>
								<NavLink
									to='/listings/new'
									className={getLinkClass}
									onClick={closeMenu}>
									Add Listing
								</NavLink>
								<span className='block py-3 px-4 text-muted text-[0.9rem]'>{user.username}</span>
								<button type='button' className={cn(linkClass, 'font-inherit w-full border-0 bg-transparent text-left cursor-pointer')} onClick={handleLogout}>
									Log Out
								</button>
							</>
						) : (
							<NavLink
								to='/login'
								className={getLinkClass}
								onClick={closeMenu}>
								Log In
							</NavLink>
						)}
					</nav>
				)}
			</aside>
		</div>
	);
};
