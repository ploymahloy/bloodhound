import { Routes, Route } from 'react-router-dom';
import { Navbar, ProtectedRoute } from './components';
import { CreateListing, Health, Home, Login, SearchResults } from './pages';

const App = () => {
	return (
		<div className='h-dvh flex flex-col'>
			<Navbar />
			<main className='flex-1 min-h-0 flex flex-col overflow-auto'>
				<Routes>
					<Route path='/' element={<Home />} />
					<Route path='/search' element={<SearchResults />} />
					<Route
						path='/listings/new'
						element={
							<ProtectedRoute>
								<CreateListing />
							</ProtectedRoute>
						}
					/>
					<Route path='/login' element={<Login />} />
					<Route path='/health' element={<Health />} />
				</Routes>
			</main>
		</div>
	);
};

export default App;
