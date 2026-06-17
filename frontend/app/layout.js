import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata = {
    title: 'CrunchyFree',
    description: 'Browse, watch, and track anime progress',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={inter.variable}>
            <body className="font-sans antialiased">
                <AuthProvider>
                    <Navbar />
                    <main className="px-4 sm:px-6 py-6 max-w-7xl mx-auto min-h-[60vh]">{children}</main>
                    <footer className="mt-16 border-t border-zinc-900 py-8 px-6 text-center text-xs text-zinc-500">
                        CrunchyFree · for personal use only · not affiliated with AnimePahe or Crunchyroll
                    </footer>
                </AuthProvider>
            </body>
        </html>
    );
}
