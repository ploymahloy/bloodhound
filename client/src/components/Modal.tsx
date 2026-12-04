import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '../lib/cn';

export type ModalProps = {
	isOpen: boolean;
	onClose: () => void;
	title?: string;
	className?: string;
	children: ReactNode;
};

export const Modal = ({ isOpen, onClose, title, className, children }: ModalProps) => {
	useEffect(() => {
		if (!isOpen) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose();
			}
		};

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [isOpen, onClose]);

	if (!isOpen) return null;

	const titleId = title ? 'modal-title' : undefined;

	return (
		<div
			className='fixed inset-0 flex items-center justify-center p-4 bg-[rgba(10,10,10,0.7)] z-50'
			onClick={event => {
				if (event.target === event.currentTarget) {
					onClose();
				}
			}}>
			<div className={cn(
				'w-full max-w-[30rem] max-h-[90dvh] flex flex-col rounded-xl bg-surface overflow-hidden',
				'max600:max-w-full max600:max-h-[95dvh] max600:rounded-lg',
				className
			)} role='dialog' aria-modal='true' aria-labelledby={titleId}>
				<div className='flex items-center justify-between px-5 py-4 border-b border-[rgba(148,163,184,0.35)] max600:px-4 max600:py-[0.875rem]'>
					{title && (
						<h2 id={titleId} className='m-0 text-[length:1rem] font-semibold text-ink'>
							{title}
						</h2>
					)}
					<button type='button' className='border-0 bg-transparent text-muted text-[length:1.5rem] leading-none cursor-pointer rounded-full size-9 flex items-center justify-center hover:bg-[rgba(148,163,184,0.18)] hover:text-ink' onClick={onClose} aria-label='Close profile details'>
						<X size={20} aria-hidden />
					</button>
				</div>
				<div className='pt-4 px-5 pb-5 overflow-y-auto max600:pt-[0.875rem] max600:px-4 max600:pb-[1.125rem]'>{children}</div>
			</div>
		</div>
	);
};
