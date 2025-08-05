import React, { useState, useEffect, createContext, useContext } from 'react';

// --- Helper Functions for Icons ---
const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const LogOutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
const SearchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>;
const StethoscopeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 4.5l3 3"/><path d="M17.5 17.5l3 3"/><path d="M6.36 8.64A9 9 0 0 1 17.64 20"/><path d="M12 12v4h4"/><path d="M17.64 6.36A9 9 0 0 1 6 17.36"/><path d="M12 12v-4H8"/></svg>;
const ChevronLeftIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>;
const Spinner = () => (
    <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
    </div>
);

// --- Authentication Context ---
const AuthContext = createContext(null);
const API_URL = 'http://localhost:5000/api'; // Your backend server URL

const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(null);
    const [isAuthReady, setIsAuthReady] = useState(false);

    useEffect(() => {
        const userToken = localStorage.getItem('token');
        if (userToken) {
            setToken(userToken);
            setUser({ loggedIn: true });
        }
        setIsAuthReady(true);
    }, []);

    const login = (newToken) => {
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser({ loggedIn: true });
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ token, user, login, logout, isAuthReady }}>
            {children}
        </AuthContext.Provider>
    );
};

const useAuth = () => useContext(AuthContext);

// --- Components ---

// Login and Signup Page
const AuthPage = () => {
    const { login } = useAuth();
    const [view, setView] = useState('login'); // 'login', 'signup', 'forgotPassword'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleAuthAction = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');
        const url = view === 'login' ? `${API_URL}/auth/login` : `${API_URL}/auth/register`;
        const payload = view === 'login' ? { email, password } : { fullName, email, password };
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.msg || 'An error occurred.');
            login(data.token);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');
        try {
            // In a real app, you would make an API call here.
            // await fetch(`${API_URL}/auth/forgot-password`, { ... });
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network request
            setMessage('If an account with that email exists, a password reset link has been sent.');
        } catch (err) {
            setError('Failed to send reset link. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const renderForgotPasswordView = () => (
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
            <div className="flex justify-center mb-6"><img src="house-chimney-medical.svg" alt="" /><h1 className="text-2xl font-bold text-gray-700 ml-2">Medical Record System</h1></div>
            <h2 className="text-xl font-semibold text-center text-gray-600 mb-6">Reset Password</h2>
            <p className="text-center text-gray-500 text-sm mb-4">Enter your email address and we will send you a link to reset your password.</p>
            {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">{error}</p>}
            {message && <p className="bg-green-100 text-green-700 p-3 rounded-md mb-4 text-sm">{message}</p>}
            <form onSubmit={handleForgotPassword}>
                <div className="mb-4"><label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="reset-email">Email</label><input id="reset-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="shadow-sm appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500" required /></div>
                <div className="flex items-center justify-between"><button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:shadow-outline w-full disabled:bg-blue-300" disabled={loading}>{loading ? 'Sending...' : 'Send Reset Link'}</button></div>
            </form>
            <p className="text-center text-gray-500 text-sm mt-6">
                Remember your password?
                <button onClick={() => { setView('login'); setError(''); setMessage(''); }} className="font-bold text-blue-500 hover:text-blue-700 ml-1">
                    Sign In
                </button>
            </p>
        </div>
    );

    const renderLoginSignUpView = () => (
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
            <div className="flex justify-center mb-6"><StethoscopeIcon /><h1 className="text-2xl font-bold text-gray-700 ml-2">Medical Record System</h1></div>
            <h2 className="text-xl font-semibold text-center text-gray-600 mb-6">{view === 'login' ? 'Doctor Login' : 'Doctor Sign Up'}</h2>
            {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">{error}</p>}
            <form onSubmit={handleAuthAction}>
                {view === 'signup' && (<div className="mb-4"><label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="fullName">Full Name</label><input id="fullName" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="shadow-sm appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500" required /></div>)}
                <div className="mb-4"><label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">Email</label><input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="shadow-sm appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500" required /></div>
                <div className="mb-6"><label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">Password</label><input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="shadow-sm appearance-none border rounded-md w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500" required /></div>
                {view === 'login' && <div className="text-right mb-4"><button type="button" onClick={() => { setView('forgotPassword'); setError(''); }} className="text-sm font-bold text-blue-500 hover:text-blue-700">Forgot Password?</button></div>}
                <div className="flex items-center justify-between"><button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:shadow-outline w-full disabled:bg-blue-300" disabled={loading}>{loading ? 'Processing...' : (view === 'login' ? 'Sign In' : 'Sign Up')}</button></div>
            </form>
            <p className="text-center text-gray-500 text-sm mt-6">
                {view === 'login' ? "Don't have an account?" : "Already have an account?"}
                <button onClick={() => { setView(view === 'login' ? 'signup' : 'login'); setError(''); }} className="font-bold text-blue-500 hover:text-blue-700 ml-1">
                    {view === 'login' ? 'Sign Up' : 'Sign In'}
                </button>
            </p>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
            {view === 'forgotPassword' ? renderForgotPasswordView() : renderLoginSignUpView()}
        </div>
    );
};

// Patient Dashboard
const DashboardPage = ({ setPage, setSelectedPatientId }) => {
    const { logout, token } = useAuth();
    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!token) return;
        const fetchPatients = async () => {
            setLoading(true);
            setError('');
            try {
                const response = await fetch(`${API_URL}/patients`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) {
                    const data = await response.json();
                    throw new Error(data.msg || 'Failed to fetch patients.');
                }
                const data = await response.json();
                setPatients(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchPatients();
    }, [token]);

    const filteredPatients = patients.filter(p =>
        p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p._id && p._id.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const handleSelectPatient = (id) => {
        setSelectedPatientId(id);
        setPage('patientDetails');
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <header className="bg-white shadow-md"><div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center"><h1 className="text-2xl font-bold text-gray-800 flex items-center"><StethoscopeIcon /> <span className="ml-2">Patient Dashboard</span></h1><button onClick={logout} className="flex items-center text-sm font-medium text-gray-600 hover:text-red-500 p-2 rounded-md bg-gray-100 hover:bg-red-100 transition"><LogOutIcon /><span className="ml-2">Logout</span></button></div></header>
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <div className="bg-white p-6 rounded-lg shadow-sm">
                        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4"><div className="relative w-full sm:w-1/2"><input type="text" placeholder="Search by name or ID..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" /><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><SearchIcon /></div></div><button onClick={() => setPage('addPatient')} className="w-full sm:w-auto flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition"><PlusIcon /><span className="ml-2">Add New Patient</span></button></div>
                        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
                        {loading ? <Spinner /> : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full bg-white">
                                    <thead className="bg-gray-50"><tr><th className="text-left py-3 px-4 uppercase font-semibold text-sm text-gray-600">Name</th><th className="text-left py-3 px-4 uppercase font-semibold text-sm text-gray-600">Patient ID</th><th className="text-left py-3 px-4 uppercase font-semibold text-sm text-gray-600">Date of Birth</th><th className="text-left py-3 px-4 uppercase font-semibold text-sm text-gray-600">Gender</th></tr></thead>
                                    <tbody className="text-gray-700">
                                        {filteredPatients.length > 0 ? filteredPatients.map(patient => (<tr key={patient._id} onClick={() => handleSelectPatient(patient._id)} className="hover:bg-gray-100 cursor-pointer border-b border-gray-200"><td className="text-left py-3 px-4 font-medium">{patient.fullName}</td><td className="text-left py-3 px-4 text-sm">{patient._id}</td><td className="text-left py-3 px-4">{patient.dob}</td><td className="text-left py-3 px-4">{patient.gender}</td></tr>)) : (<tr><td colSpan="4" className="text-center py-10 text-gray-500">No patients found.</td></tr>)}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

// Add Patient Page
const AddPatientPage = ({ setPage }) => {
    const { token } = useAuth();
    const [formData, setFormData] = useState({ fullName: '', dob: '', gender: 'Male', phone: '', email: '', address: '', initialMedicalHistory: '', allergies: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`${API_URL}/patients`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData),
            });
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.msg || 'Failed to add patient.');
            }
            setPage('dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <header className="bg-white shadow-md"><div className="max-w-4xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex items-center"><button onClick={() => setPage('dashboard')} className="p-2 rounded-full hover:bg-gray-200 mr-4"><img src="house-chimeny-medical.svg" alt="" /></button><h1 className="text-2xl font-bold text-gray-800">Add New Patient</h1></div></header>
            <main className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
                <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-sm space-y-6">
                    {error && <p className="bg-red-100 text-red-700 p-3 rounded-md text-sm">{error}</p>}
                    <div className="border-b border-gray-900/10 pb-6"><h2 className="text-base font-semibold leading-7 text-gray-900">Personal Information</h2><div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-6"><div className="sm:col-span-3"><label htmlFor="fullName" className="block text-sm font-medium leading-6 text-gray-900">Full name</label><input type="text" name="fullName" id="fullName" value={formData.fullName} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" /></div><div className="sm:col-span-3"><label htmlFor="dob" className="block text-sm font-medium leading-6 text-gray-900">Date of Birth</label><input type="date" name="dob" id="dob" value={formData.dob} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" /></div><div className="sm:col-span-3"><label htmlFor="gender" className="block text-sm font-medium leading-6 text-gray-900">Gender</label><select id="gender" name="gender" value={formData.gender} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"><option>Male</option><option>Female</option><option>Other</option></select></div><div className="sm:col-span-3"><label htmlFor="phone" className="block text-sm font-medium leading-6 text-gray-900">Phone Number</label><input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" /></div><div className="sm:col-span-6"><label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900">Email address</label><input id="email" name="email" type="email" value={formData.email} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" /></div><div className="col-span-full"><label htmlFor="address" className="block text-sm font-medium leading-6 text-gray-900">Street address</label><input type="text" name="address" id="address" value={formData.address} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" /></div></div></div>
                    <div className="border-b border-gray-900/10 pb-6"><h2 className="text-base font-semibold leading-7 text-gray-900">Medical Information</h2><div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-6"><div className="col-span-full"><label htmlFor="initialMedicalHistory" className="block text-sm font-medium leading-6 text-gray-900">Initial Medical History</label><textarea id="initialMedicalHistory" name="initialMedicalHistory" rows="3" value={formData.initialMedicalHistory} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"></textarea><p className="mt-2 text-sm text-gray-500">Brief summary of past conditions, surgeries, etc.</p></div><div className="col-span-full"><label htmlFor="allergies" className="block text-sm font-medium leading-6 text-gray-900">Allergies</label><input type="text" name="allergies" id="allergies" value={formData.allergies} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" /><p className="mt-2 text-sm text-gray-500">Separate allergies with a comma.</p></div></div></div>
                    <div className="mt-6 flex items-center justify-end gap-x-6"><button type="button" onClick={() => setPage('dashboard')} className="text-sm font-semibold leading-6 text-gray-900">Cancel</button><button type="submit" disabled={loading} className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:bg-blue-300">{loading ? 'Saving...' : 'Save Patient'}</button></div>
                </form>
            </main>
        </div>
    );
};

// Patient Details Page
const PatientDetailsPage = ({ setPage, patientId }) => {
    const { token } = useAuth();
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showVisitForm, setShowVisitForm] = useState(false);
    const [newVisit, setNewVisit] = useState({ date: new Date().toISOString().split('T')[0], symptoms: '', diagnosis: '', prescription: '', notes: '' });

    useEffect(() => {
        if (!token || !patientId) return;
        const fetchPatient = async () => {
            setLoading(true);
            try {
                const response = await fetch(`${API_URL}/patients/${patientId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) {
                    const data = await response.json();
                    throw new Error(data.msg || 'Patient not found.');
                }
                const data = await response.json();
                setPatient(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchPatient();
    }, [patientId, token]);
    
    const handleAddVisit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_URL}/patients/${patientId}/visits`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(newVisit),
            });
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.msg || 'Could not add visit.');
            }
            const updatedPatient = await response.json();
            setPatient(updatedPatient);
            setNewVisit({ date: new Date().toISOString().split('T')[0], symptoms: '', diagnosis: '', prescription: '', notes: '' });
            setShowVisitForm(false);
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) return <div className="min-h-screen bg-gray-100 flex items-center justify-center"><Spinner /></div>;
    if (error) return <div className="min-h-screen bg-gray-100 flex items-center justify-center"><p className="text-red-500 p-4 bg-red-100 rounded-md">{error}</p></div>;
    if (!patient) return null;

    return (
        <div className="min-h-screen bg-gray-100">
            <header className="bg-white shadow-md"><div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex items-center"><button onClick={() => setPage('dashboard')} className="p-2 rounded-full hover:bg-gray-200 mr-4"><ChevronLeftIcon /></button><h1 className="text-2xl font-bold text-gray-800">Patient Record: {patient.fullName}</h1></div></header>
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="space-y-8">
                    <div className="bg-white p-6 rounded-lg shadow-sm"><h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Personal Details</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm"><div><strong className="text-gray-600">Patient ID:</strong> {patient._id}</div><div><strong className="text-gray-600">Date of Birth:</strong> {patient.dob}</div><div><strong className="text-gray-600">Gender:</strong> {patient.gender}</div><div><strong className="text-gray-600">Phone:</strong> {patient.phone}</div><div className="md:col-span-2"><strong className="text-gray-600">Email:</strong> {patient.email}</div><div className="md:col-span-2"><strong className="text-gray-600">Address:</strong> {patient.address}</div></div></div>
                    <div className="bg-white p-6 rounded-lg shadow-sm"><h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Medical Summary</h3><div className="space-y-4 text-sm"><div><strong className="text-gray-600 block mb-1">Allergies:</strong><p className="pl-2">{patient.allergies && patient.allergies.length > 0 ? patient.allergies.join(', ') : 'None reported'}</p></div><div><strong className="text-gray-600 block mb-1">Initial Medical History:</strong><p className="pl-2 whitespace-pre-wrap">{patient.initialMedicalHistory || 'No history provided.'}</p></div></div></div>
                    <div className="bg-white p-6 rounded-lg shadow-sm">
                        <div className="flex justify-between items-center border-b pb-2 mb-4"><h3 className="text-lg font-semibold text-gray-900">Visit History</h3><button onClick={() => setShowVisitForm(!showVisitForm)} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg text-sm">{showVisitForm ? 'Cancel' : 'Add New Visit'}</button></div>
                        {showVisitForm && (<form onSubmit={handleAddVisit} className="bg-gray-50 p-4 rounded-lg mb-6 space-y-4"><h4 className="font-semibold">New Visit Form</h4><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><input type="date" value={newVisit.date} onChange={e => setNewVisit({...newVisit, date: e.target.value})} className="w-full p-2 border rounded-md" /><input type="text" placeholder="Symptoms" value={newVisit.symptoms} onChange={e => setNewVisit({...newVisit, symptoms: e.target.value})} className="w-full p-2 border rounded-md md:col-span-2" /><textarea placeholder="Diagnosis" value={newVisit.diagnosis} onChange={e => setNewVisit({...newVisit, diagnosis: e.target.value})} className="w-full p-2 border rounded-md md:col-span-2" rows="2"></textarea><textarea placeholder="Prescription" value={newVisit.prescription} onChange={e => setNewVisit({...newVisit, prescription: e.target.value})} className="w-full p-2 border rounded-md md:col-span-2" rows="2"></textarea><textarea placeholder="Additional Notes" value={newVisit.notes} onChange={e => setNewVisit({...newVisit, notes: e.target.value})} className="w-full p-2 border rounded-md md:col-span-2" rows="2"></textarea></div><button type="submit" className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg text-sm">Save Visit</button></form>)}
                        <div className="space-y-6">{patient.visits && patient.visits.length > 0 ? patient.visits.map((visit, index) => (<div key={index} className="border p-4 rounded-md bg-gray-50"><div className="flex justify-between items-center mb-2"><p className="font-semibold text-gray-800">Visit Date: {visit.date}</p><p className="text-xs text-gray-500">Doctor: {visit.doctorId}</p></div><div className="text-sm space-y-2 pl-2"><p><strong className="text-gray-600">Symptoms:</strong> {visit.symptoms}</p><p><strong className="text-gray-600">Diagnosis:</strong> {visit.diagnosis}</p><p><strong className="text-gray-600">Prescription:</strong> {visit.prescription}</p>{visit.notes && <p><strong className="text-gray-600">Notes:</strong> {visit.notes}</p>}</div></div>)) : (<p className="text-center text-gray-500 py-4">No visit history recorded.</p>)}</div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// Main App Component
function App() {
    const { user, isAuthReady } = useAuth();
    // Start with a loading state to prevent flash of incorrect page
    const [page, setPage] = useState('loading'); 
    const [selectedPatientId, setSelectedPatientId] = useState(null);

    useEffect(() => {
        // This effect runs when the authentication check is complete
        if (isAuthReady) {
            if (user) {
                setPage('dashboard');
            } else {
                setPage('auth');
            }
        }
    }, [user, isAuthReady]);


    const renderPage = () => {
        // Show a spinner while we check for a logged-in user
        if (page === 'loading') {
            return <div className="min-h-screen bg-gray-100 flex items-center justify-center"><Spinner /></div>;
        }
        // If not logged in, always show the AuthPage
        if (!user) {
            return <AuthPage />;
        }
        // If logged in, show the correct page from the state
        switch (page) {
            case 'dashboard':
                return <DashboardPage setPage={setPage} setSelectedPatientId={setSelectedPatientId} />;
            case 'addPatient':
                return <AddPatientPage setPage={setPage} />;
            case 'patientDetails':
                return <PatientDetailsPage setPage={setPage} patientId={selectedPatientId} />;
            default:
                // Fallback to the authentication page if something goes wrong
                return <AuthPage />;
        }
    };
    return <div>{renderPage()}</div>;
}

export default function MedicalRecordSystemWrapper() {
    return (
        <AuthProvider>
            <App />
        </AuthProvider>
    );
}


//................................................................................................



// import React, { useState, useEffect } from 'react';
// import { AuthProvider, useAuth } from './context/AuthContext';
// import AuthPage from './components/AuthPage';
// import DashboardPage from './components/DashboardPage';
// import AddPatientPage from './components/AddPatientPage';
// import PatientDetailsPage from './components/PatientDetailsPage';
// import Spinner from './components/common/Spinner';

// function App() {
//     const { user, isAuthReady } = useAuth();
//     const [page, setPage] = useState('loading'); 
//     const [selectedPatientId, setSelectedPatientId] = useState(null);

//     useEffect(() => {
//         if (isAuthReady) {
//             if (user) {
//                 setPage('dashboard');
//             } else {
//                 setPage('auth');
//             }
//         }
//     }, [user, isAuthReady]);

//     const renderPage = () => {
//         if (page === 'loading') {
//             return <div className="min-h-screen bg-gray-100 flex items-center justify-center"><Spinner /></div>;
//         }
//         if (!user) {
//             return <AuthPage />;
//         }
//         switch (page) {
//             case 'dashboard':
//                 return <DashboardPage setPage={setPage} setSelectedPatientId={setSelectedPatientId} />;
//             case 'addPatient':
//                 return <AddPatientPage setPage={setPage} />;
//             case 'patientDetails':
//                 return <PatientDetailsPage setPage={setPage} patientId={selectedPatientId} />;
//             default:
//                 return <AuthPage />;
//         }
//     };
//     return <div>{renderPage()}</div>;
// }

// // Wrap the main App component with the AuthProvider
// export default function MedicalRecordSystemWrapper() {
//     return (
//         <AuthProvider>
//             <App />
//         </AuthProvider>
//     );
